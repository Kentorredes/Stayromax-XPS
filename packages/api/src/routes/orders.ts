/**
 * Orders Routes
 * Authenticated order management.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const orderQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']).optional(),
});

const orderParamsSchema = z.object({
  id: z.string().cuid(),
});

const warrantySchema = z.object({
  serialNumber: z.string().min(5).max(50),
});

/**
 * GET /orders
 * List user orders
 */
router.get('/', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const query = orderQuerySchema.parse(req.query);
  const { page, limit, status } = query;

  const where: Record<string, unknown> = { userId: req.userId };
  if (status) where.status = status;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        items: {
          include: {
            product: { select: { name: true, slug: true, images: true } },
            variant: { select: { name: true } },
          },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  });

  res.json({
    data: orders.map((order) => ({
      ...order,
      subtotal: order.subtotal / 100,
      shippingCost: order.shippingCost / 100,
      tax: order.tax / 100,
      total: order.total / 100,
      items: order.items.map((item) => ({
        ...item,
        price: item.price / 100,
      })),
    })),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * GET /orders/:id
 * Get single order details
 */
router.get('/:id', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = orderParamsSchema.parse(req.params);

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true, images: true, specs: true } },
          variant: { select: { id: true, name: true, sku: true, attributes: true } },
        },
      },
      user: { select: { id: true, name: true, email: true, phone: true } },
      warranties: true,
    },
  });

  if (!order) {
    throw ApiError.notFound('Order not found');
  }

  // Verify ownership
  if (order.userId !== req.userId) {
    throw ApiError.forbidden();
  }

  res.json({
    data: {
      ...order,
      subtotal: order.subtotal / 100,
      shippingCost: order.shippingCost / 100,
      tax: order.tax / 100,
      total: order.total / 100,
      items: order.items.map((item) => ({
        ...item,
        price: item.price / 100,
      })),
    },
  });
});

/**
 * POST /orders/:id/warranty
 * Register product warranty
 */
router.post('/:id/warranty', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = orderParamsSchema.parse(req.params);
  const data = warrantySchema.parse(req.body);

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    throw ApiError.notFound('Order not found');
  }

  if (order.userId !== req.userId) {
    throw ApiError.forbidden();
  }

  if (order.status !== 'DELIVERED') {
    throw ApiError.badRequest('Warranty can only be registered after delivery');
  }

  // Check if warranty already registered for this order
  const existing = await prisma.warranty.findFirst({ where: { orderId: id } });
  if (existing) {
    throw ApiError.conflict('Warranty already registered for this order');
  }

  // Check serial number uniqueness
  const serialExists = await prisma.warranty.findUnique({ where: { serialNumber: data.serialNumber } });
  if (serialExists) {
    throw ApiError.conflict('Serial number already registered');
  }

  // Get first product from order (or could register per item)
  const firstItem = order.items[0];

  const warranty = await prisma.warranty.create({
    data: {
      orderId: order.id,
      userId: req.userId!,
      productId: firstItem.productId,
      serialNumber: data.serialNumber,
      expiresAt: new Date(Date.now() + order.items[0]?.product?.warrantyYears * 365 * 24 * 60 * 60 * 1000 || 10 * 365 * 24 * 60 * 60 * 1000),
    },
  });

  res.status(201).json({ data: warranty });
});

/**
 * GET /orders/:id/tracking
 * Get order tracking info
 */
router.get('/:id/tracking', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = orderParamsSchema.parse(req.params);

  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      trackingNumber: true,
      trackingUrl: true,
      shippedAt: true,
      deliveredAt: true,
      items: { select: { productName: true, variantName: true, quantity: true } },
      shippingAddress: true,
    },
  });

  if (!order) {
    throw ApiError.notFound('Order not found');
  }

  if (order.userId !== req.userId) {
    throw ApiError.forbidden();
  }

  // TODO: Integrate with shipping provider API for real-time tracking
  const trackingEvents = [
    { status: 'Order Placed', timestamp: order.createdAt, completed: true },
    { status: 'Processing', timestamp: order.updatedAt, completed: order.status !== 'PENDING' && order.status !== 'PAID' },
    { status: 'Shipped', timestamp: order.shippedAt, completed: !!order.shippedAt },
    { status: 'Out for Delivery', timestamp: null, completed: false },
    { status: 'Delivered', timestamp: order.deliveredAt, completed: !!order.deliveredAt },
  ];

  res.json({
    data: {
      orderId: order.id,
      status: order.status,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
      events: trackingEvents,
      items: order.items,
      shippingAddress: order.shippingAddress,
    },
  });
});

export { router as orderRoutes };