/**
 * STAYROMAX Shared Types
 * Source of truth for all type definitions across packages.
 * Append-only — never remove or change existing types without coordination.
 */

// Branded types for type safety
type Brand<T, B> = T & { __brand: B };
type ProductId = Brand<string, 'ProductId'>;
type OrderId = Brand<string, 'OrderId'>;
type UserId = Brand<string, 'UserId'>;
type CartId = Brand<string, 'CartId'>;

// Product
export interface ProductSpecs {
  height: string;
  firmness: 'soft' | 'medium' | 'medium-firm' | 'firm';
  layers: number;
  certifications: string[];
  materials: string[];
  weight?: string;
}

export interface Product {
  id: ProductId;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: 'SAR';
  images: string[];
  specs: ProductSpecs;
  inStock: boolean;
  trialDays: number;
  warrantyYears: number;
  category: 'mattress' | 'pillow' | 'protector' | 'sheets' | 'accessories';
  variants: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  inStock: boolean;
  attributes: Record<string, string>; // e.g., { size: 'king', firmness: 'medium-firm' }
}

// Cart
export interface CartItem {
  productId: ProductId;
  variantId: string;
  quantity: number;
  price: number; // snapshot at add time
}

export interface Cart {
  id: CartId;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  updatedAt: string;
}

// Shipping
export interface ShippingAddress {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: 'SA'; // Saudi Arabia only for MVP
}

// Orders
export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

export interface OrderItem {
  productId: ProductId;
  variantId: string;
  quantity: number;
  price: number;
  productName: string;
  variantName: string;
}

export interface Order {
  id: OrderId;
  userId?: UserId;
  guestEmail?: string;
  status: OrderStatus;
  items: OrderItem[];
  shipping: ShippingAddress;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  paymentMethod: 'mada' | 'visa' | 'mastercard' | 'apple_pay' | 'tabby';
  paymentId?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  createdAt: string;
  updatedAt: string;
  shippedAt?: string;
  deliveredAt?: string;
}

// User
export interface User {
  id: UserId;
  email: string;
  name: string;
  phone?: string;
  addresses: ShippingAddress[];
  createdAt: string;
  updatedAt: string;
}

// API Response wrappers
export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

// Webhook events
export type WebhookEventType =
  | 'order.created'
  | 'order.paid'
  | 'order.shipped'
  | 'order.delivered'
  | 'warranty.registered';

export interface WebhookEvent<T = unknown> {
  id: string;
  type: WebhookEventType;
  payload: T;
  createdAt: string;
}