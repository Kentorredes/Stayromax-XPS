/**
 * Authentication Routes
 * Register, login, refresh, password reset.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, generateAccessToken, generateRefreshToken, verifyRefreshToken, extractRefreshToken, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const refreshSchema = z.object({
  refreshToken: z.string().optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(128),
});

/**
 * POST /auth/register
 * Register new user
 */
router.post('/register', async (req, res: Response) => {
  const data = registerSchema.parse(req.body);

  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw ApiError.conflict('Email already registered');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 12);

  // Create user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      name: data.name,
      phone: data.phone,
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  // Generate tokens
  const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });

  // Store refresh token in session
  await prisma.session.create({
    data: {
      userId: user.id,
      token: accessToken,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    user,
    accessToken,
  });
});

/**
 * POST /auth/login
 * Login user
 */
router.post('/login', async (req, res: Response) => {
  const data = loginSchema.parse(req.body);

  // Find user
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  // Verify password
  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  // Generate tokens
  const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });

  // Store refresh token in session
  await prisma.session.create({
    data: {
      userId: user.id,
      token: accessToken,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  // Set refresh token as httpOnly cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    accessToken,
  });
});

/**
 * POST /auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req, res: Response) => {
  const refreshToken = extractRefreshToken(req);

  if (!refreshToken) {
    throw ApiError.unauthorized('Refresh token required');
  }

  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  // Verify session exists and is valid
  const session = await prisma.session.findUnique({
    where: { refreshToken },
  });

  if (!session || session.expiresAt < new Date()) {
    throw ApiError.unauthorized('Session expired');
  }

  // Generate new tokens
  const newAccessToken = generateAccessToken({ userId: payload.userId, email: payload.email, role: payload.role });
  const newRefreshToken = generateRefreshToken({ userId: payload.userId, email: payload.email, role: payload.role });

  // Update session
  await prisma.session.update({
    where: { id: session.id },
    data: {
      token: newAccessToken,
      refreshToken: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  // Set new refresh token cookie
  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ accessToken: newAccessToken });
});

/**
 * POST /auth/logout
 * Logout user (invalidate session)
 */
router.post('/logout', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const refreshToken = extractRefreshToken(req);

  if (refreshToken) {
    await prisma.session.deleteMany({ where: { refreshToken } });
  }

  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

/**
 * POST /auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', async (req, res: Response) => {
  const data = forgotPasswordSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: data.email } });

  // Always return success to prevent email enumeration
  if (!user) {
    return res.json({ message: 'If the email exists, a reset link has been sent' });
  }

  // TODO: Generate reset token, send email
  // For now, just log
  console.log(`Password reset requested for: ${data.email}`);

  res.json({ message: 'If the email exists, a reset link has been sent' });
});

/**
 * POST /auth/reset-password
 * Reset password with token
 */
router.post('/reset-password', async (req, res: Response) => {
  const data = resetPasswordSchema.parse(req.body);

  // TODO: Verify reset token from database/email
  // For now, just return success
  res.json({ message: 'Password reset successful' });
});

/**
 * GET /auth/me
 * Get current user profile
 */
router.get('/me', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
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
    },
  });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.json({ user });
});

export { router as authRoutes };