/**
 * Product Routes
 * Public product catalog endpoints.
 */

import { Router, Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { optionalAuthMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { ApiError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const productQuerySchema = z.object({
  category: z.enum(['MATTRESS', 'PILLOW', 'PROTECTOR', 'SHEETS', 'ACCESSORIES']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).default('newest'),
  inStock: z.coerce.boolean().optional(),
});

const productParamsSchema = z.object({
  slug: z.string(),
});

/**
 * GET /products
 * List products with filtering and pagination
 */
router.get('/', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const query = productQuerySchema.parse(req.query);
  const { category, page, limit, sort, inStock } = query;

  const where: Record<string, unknown> = {
    isActive: true,
  };

  if (category) where.category = category;
  if (inStock !== undefined) where.inStock = inStock;

  let orderBy: Record<string, 'asc' | 'desc'> = { createdAt: 'desc' };
  if (sort === 'price_asc') orderBy = { basePrice: 'asc' };
  else if (sort === 'price_desc') orderBy = { basePrice: 'desc' };
  else if (sort === 'popular') orderBy = { sortOrder: 'asc' };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        variants: {
          where: { inStock: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),
    prisma.product.count({ where }),
  ]);

  res.json({
    data: products.map((p) => ({
      ...p,
      basePrice: p.basePrice / 100, // Convert to SAR
      variants: p.variants.map((v) => ({
        ...v,
        price: v.price / 100,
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
 * GET /products/:slug
 * Get single product with full details
 */
router.get('/:slug', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { slug } = productParamsSchema.parse(req.params);

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      variants: {
        where: { inStock: true },
        orderBy: { sortOrder: 'asc' },
      },
      reviews: {
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          userName: true,
          rating: true,
          title: true,
          content: true,
          verified: true,
          createdAt: true,
        },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!product) {
    throw ApiError.notFound('Product not found');
  }

  // Calculate average rating
  const avgRating = product.reviews.length > 0
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : 0;

  res.json({
    data: {
      ...product,
      basePrice: product.basePrice / 100,
      variants: product.variants.map((v) => ({
        ...v,
        price: v.price / 100,
      })),
      averageRating: Math.round(avgRating * 10) / 10,
      reviewCount: product._count.reviews,
    },
  });
});

/**
 * GET /products/:slug/variants
 * Get product variants (for PDP variant selector)
 */
router.get('/:slug/variants', optionalAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const { slug } = productParamsSchema.parse(req.params);

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    select: {
      id: true,
      variants: {
        where: { inStock: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!product) {
    throw ApiError.notFound('Product not found');
  }

  res.json({
    data: product.variants.map((v) => ({
      ...v,
      price: v.price / 100,
    })),
  });
});

export { router as productRoutes };