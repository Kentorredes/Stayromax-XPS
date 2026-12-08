/**
 * Cart Routes
 * Authenticated cart management.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const addItemSchema = z.object({
  productId: z.string().cuid(),
  variantId: z.string().cuid(),
  quantity: z.number().int().positive().max(10).default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(0).max(10),
});

const cartParamsSchema = z.object({
  itemId: z.string().cuid(),
});

/**
 * Get or create cart for user/session
 */
async function getOrCreateCart(userId: string | undefined, sessionId: string | undefined) {
  if (userId) {
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }
    return cart;
  }

  if (sessionId) {
    let cart = await prisma.cart.findUnique({ where: { sessionId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { sessionId } });
    }
    return cart;
  }

  throw ApiError.badRequest('User ID or session ID required');
}

/**
 * GET /cart
 * Get current cart
 */
router.get('/', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const cart = await getOrCreateCart(req.userId, req.headers['x-session-id'] as string);

  const cartWithItems = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: {
            select: { id: true, name: true, slug: true, images: true, basePrice: true },
          },
          variant: {
            select: { id: true, name: true, sku: true, price: true, attributes: true },
          },
        },
      },
    },
  });

  if (!cartWithItems) {
    return res.json({ data: { items: [], subtotal: 0, shipping: 0, tax: 0, total: 0 } });
  }

  const subtotal = cartWithItems.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 0 ? 0 : 0; // Free shipping for MVP
  const tax = Math.round(subtotal * 0.15); // 15% VAT
  const total = subtotal + shipping + tax;

  res.json({
    data: {
      items: cartWithItems.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        price: item.price / 100,
        product: {
          ...item.product,
          basePrice: item.product.basePrice / 100,
        },
        variant: {
          ...item.variant,
          price: item.variant.price / 100,
        },
      })),
      subtotal: subtotal / 100,
      shipping: shipping / 100,
      tax: tax / 100,
      total: total / 100,
    },
  });
});

/**
 * POST /cart/items
 * Add item to cart
 */
router.post('/items', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const data = addItemSchema.parse(req.body);

  // Verify variant exists and in stock
  const variant = await prisma.productVariant.findUnique({
    where: { id: data.variantId },
    include: { product: true },
  });

  if (!variant || !variant.inStock) {
    throw ApiError.notFound('Variant not available');
  }

  if (variant.productId !== data.productId) {
    throw ApiError.badRequest('Variant does not belong to product');
  }

  const cart = await getOrCreateCart(req.userId, req.headers['x-session-id'] as string);

  // Upsert cart item
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: data.variantId } },
  });

  let cartItem;
  if (existingItem) {
    cartItem = await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + data.quantity, price: variant.price },
    });
  } else {
    cartItem = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: data.productId,
        variantId: data.variantId,
        quantity: data.quantity,
        price: variant.price,
      },
    });
  }

  res.status(201).json({
    data: {
      ...cartItem,
      price: cartItem.price / 100,
    },
  });
});

/**
 * PATCH /cart/items/:itemId
 * Update cart item quantity
 */
router.patch('/items/:itemId', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { itemId } = cartParamsSchema.parse(req.params);
  const data = updateItemSchema.parse(req.body);

  const cart = await getOrCreateCart(req.userId, req.headers['x-session-id'] as string);

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });

  if (!item) {
    throw ApiError.notFound('Cart item not found');
  }

  if (data.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
    return res.json({ message: 'Item removed from cart' });
  }

  const updated = await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: data.quantity },
  });

  res.json({
    data: {
      ...updated,
      price: updated.price / 100,
    },
  });
});

/**
 * DELETE /cart/items/:itemId
 * Remove item from cart
 */
router.delete('/items/:itemId', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { itemId } = cartParamsSchema.parse(req.params);

  const cart = await getOrCreateCart(req.userId, req.headers['x-session-id'] as string);

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });

  if (!item) {
    throw ApiError.notFound('Cart item not found');
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  res.json({ message: 'Item removed from cart' });
});

/**
 * DELETE /cart
 * Clear cart
 */
router.delete('/', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const cart = await getOrCreateCart(req.userId, req.headers['x-session-id'] as string);

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  res.json({ message: 'Cart cleared' });
});

export { router as cartRoutes };