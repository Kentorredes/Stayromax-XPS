/**
 * STAYROMAX API Routes
 * Main router combining all API endpoints.
 */

import { Router } from 'express';
import { authRoutes } from './auth';
import { productRoutes } from './products';
import { cartRoutes } from './cart';
import { checkoutRoutes } from './checkout';
import { orderRoutes } from './orders';
import { userRoutes } from './user';
import { healthRoutes } from './health';

export const routes = Router();

// Health check
routes.use('/health', healthRoutes);

// Public routes
routes.use('/products', productRoutes);
routes.use('/auth', authRoutes);

// Protected routes (require authentication)
routes.use('/cart', cartRoutes);
routes.use('/checkout', checkoutRoutes);
routes.use('/orders', orderRoutes);
routes.use('/user', userRoutes);