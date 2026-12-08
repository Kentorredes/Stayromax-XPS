/**
 * Checkout Routes
 * Payment session creation and order confirmation.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, optionalAuthMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const shippingAddressSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  phone: z.string().min(8).max(20),
  address: z.string().min(5).max(200),
  city: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(10),
  country: z.literal('SA'),
});

const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().cuid(),
    variantId: z.string().cuid(),
    quantity: z.number().int().positive().max(10),
  })).min(1).max(20),
  shipping: shippingAddressSchema,
  paymentMethod: z.enum(['MADA', 'VISA', 'MASTERCARD', 'APPLE_PAY', 'TABBY']),
  email: z.string().email(),
  guestToken: z.string().optional(), // For guest checkout
});

/**
 * POST /checkout/session
 * Create checkout session (Stripe/Tabby)
 */
router.post('/session', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const data = checkoutSchema.parse(req.body);

  // Verify cart items or use provided items
  let items = data.items;
  let userId = req.userId;

  // If user is authenticated, verify cart matches
  if (userId) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { variant: true } } },
    });

    if (!cart || cart.items.length === 0) {
      throw ApiError.badRequest('Cart is empty');
    }

    // Verify items match cart
    items = cart.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    }));
  }

  // Calculate totals
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: items.map((i) => i.variantId) } },
    include: { product: true },
  });

  let subtotal = 0;
  const orderItems = items.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || !variant.inStock) {
      throw ApiError.badRequest(`Variant ${item.variantId} not available`);
    }
    if (variant.productId !== item.productId) {
      throw ApiError.badRequest('Product-variant mismatch');
    }
    const itemTotal = variant.price * item.quantity;
    subtotal += itemTotal;
    return {
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      price: variant.price,
      productName: variant.product.name,
      variantName: variant.name,
    };
  });

  const shippingCost = subtotal > 0 ? 0 : 0; // Free shipping MVP
  const tax = Math.round(subtotal * 0.15); // 15% VAT
  const total = subtotal + shippingCost + tax;

  // Create order in pending state
  const order = await prisma.order.create({
    data: {
      userId: userId || null,
      guestEmail: userId ? null : data.email,
      status: 'PENDING',
      items: { create: orderItems },
      shippingAddress: data.shipping,
      subtotal,
      shippingCost,
      tax,
      total,
      paymentMethod: data.paymentMethod,
    },
    include: { items: true },
  });

  // TODO: Create payment session with Stripe/Tabby
  // For now, return mock session
  const mockSessionId = `cs_${order.id}`;
  const mockUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id=${mockSessionId}`;

  // In production:
  // const session = await stripe.checkout.sessions.create({ ... })
  // await prisma.order.update({ where: { id: order.id }, data: { paymentId: session.id } })

  res.json({
    data: {
      sessionId: mockSessionId,
      url: mockUrl,
      orderId: order.id,
      amount: total / 100,
      currency: 'SAR',
    },
  });
});

/**
 * GET /checkout/session/:id
 * Get checkout session status
 */
router.get('/session/:id', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  // Extract order ID from mock session ID
  const orderId = id.replace('cs_', '');

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { select: { name: true, slug: true, images: true } },
          variant: { select: { name: true } },
        },
      },
    },
  });

  if (!order) {
    throw ApiError.notFound('Order not found');
  }

  // Verify ownership
  if (req.userId && order.userId !== req.userId) {
    throw ApiError.forbidden();
  }
  if (!req.userId && order.guestEmail !== req.query.email) {
    throw ApiError.forbidden();
  }

  res.json({
    data: {
      id: order.id,
      status: order.status,
      items: order.items.map((item) => ({
        ...item,
        price: item.price / 100,
        product: { ...item.product, images: item.product.images },
      })),
      shippingAddress: order.shippingAddress,
      subtotal: order.subtotal / 100,
      shippingCost: order.shippingCost / 100,
      tax: order.tax / 100,
      total: order.total / 100,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
    },
  });
});

/**
 * POST /checkout/webhook
 * Payment provider webhook (Stripe/Tabby)
 */
router.post('/webhook', async (req, res: Response) => {
  // TODO: Verify webhook signature
  // const event = stripe.webhooks.constructEvent(...)

  const event = req.body;

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          paymentId: session.payment_intent as string,
        },
      });
    }
  }

  res.json({ received: true });
});

export { router as checkoutRoutes };