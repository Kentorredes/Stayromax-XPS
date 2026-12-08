/**
 * User Routes
 * Authenticated user profile and address management.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().min(8).max(20).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
}).refine((data) => !data.currentPassword || data.newPassword, {
  message: 'New password required when current password provided',
  path: ['newPassword'],
});

const addressSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  phone: z.string().min(8).max(20),
  address: z.string().min(5).max(200),
  city: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(10),
  country: z.literal('SA'),
  isDefault: z.boolean().default(false),
});

const addressParamsSchema = z.object({
  id: z.string().cuid(),
});

/**
 * GET /user/profile
 * Get current user profile
 */
router.get('/profile', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId! },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      createdAt: true,
      addresses: { orderBy: { isDefault: 'desc' } },
      _count: { select: { orders: true, warranties: true } },
    },
  });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.json({ data: user });
});

/**
 * PATCH /user/profile
 * Update user profile
 */
router.patch('/profile', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const data = updateProfileSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Verify current password if changing password
  if (data.currentPassword) {
    const valid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!valid) {
      throw ApiError.unauthorized('Current password is incorrect');
    }
  }

  const updateData: Record<string, unknown> = {};
  if (data.name) updateData.name = data.name;
  if (data.phone) updateData.phone = data.phone;
  if (data.newPassword) updateData.passwordHash = await bcrypt.hash(data.newPassword, 12);

  const updated = await prisma.user.update({
    where: { id: req.userId! },
    data: updateData,
    select: { id: true, email: true, name: true, phone: true, role: true, updatedAt: true },
  });

  res.json({ data: updated });
});

/**
 * GET /user/addresses
 * List user addresses
 */
router.get('/addresses', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.userId! },
    orderBy: { isDefault: 'desc' },
  });

  res.json({ data: addresses });
});

/**
 * POST /user/addresses
 * Create new address
 */
router.post('/addresses', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const data = addressSchema.parse(req.body);

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: req.userId!, isDefault: true },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: req.userId!,
      ...data,
    },
  });

  res.status(201).json({ data: address });
});

/**
 * PATCH /user/addresses/:id
 * Update address
 */
router.patch('/addresses/:id', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = addressParamsSchema.parse(req.params);
  const data = addressSchema.partial().parse(req.body);

  const address = await prisma.address.findFirst({
    where: { id, userId: req.userId! },
  });

  if (!address) {
    throw ApiError.notFound('Address not found');
  }

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: req.userId!, isDefault: true, id: { not: id } },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id },
    data,
  });

  res.json({ data: updated });
});

/**
 * DELETE /user/addresses/:id
 * Delete address
 */
router.delete('/addresses/:id', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = addressParamsSchema.parse(req.params);

  const address = await prisma.address.findFirst({
    where: { id, userId: req.userId! },
  });

  if (!address) {
    throw ApiError.notFound('Address not found');
  }

  // Prevent deleting default address if it's the only one
  if (address.isDefault) {
    const count = await prisma.address.count({ where: { userId: req.userId! } });
    if (count === 1) {
      throw ApiError.badRequest('Cannot delete only address. Add another address first.');
    }
  }

  await prisma.address.delete({ where: { id } });

  res.json({ message: 'Address deleted' });
});

/**
 * GET /user/warranties
 * List user warranties
 */
router.get('/warranties', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const warranties = await prisma.warranty.findMany({
    where: { userId: req.userId! },
    include: {
      product: { select: { name: true, slug: true, images: true } },
      order: { select: { id: true, createdAt: true, status: true } },
    },
    orderBy: { registeredAt: 'desc' },
  });

  res.json({ data: warranties });
});

/**
 * GET /user/warranties/:serialNumber
 * Verify warranty by serial number (public endpoint for support)
 */
router.get('/warranties/verify/:serialNumber', async (req: AuthenticatedRequest, res: Response) => {
  const { serialNumber } = req.params;

  const warranty = await prisma.warranty.findUnique({
    where: { serialNumber },
    include: {
      product: { select: { name: true, warrantyYears: true } },
      order: { select: { createdAt: true, status: true } },
    },
  });

  if (!warranty) {
    throw ApiError.notFound('Warranty not found');
  }

  const isActive = warranty.isActive && warranty.expiresAt > new Date();

  res.json({
    data: {
      serialNumber: warranty.serialNumber,
      productName: warranty.product.name,
      registeredAt: warranty.registeredAt,
      expiresAt: warranty.expiresAt,
      isActive,
      orderStatus: warranty.order.status,
    },
  });
});

export { router as userRoutes };