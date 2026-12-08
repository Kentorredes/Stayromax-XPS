# STAYROMAX API Contracts

## Base URL
```
Production:  https://api.stayromax.com/v1
Staging:     https://api-staging.stayromax.com/v1
Local:       http://localhost:3000/api
```

## Authentication
- **Header:** `Authorization: Bearer <jwt>`
- **Refresh:** `POST /auth/refresh` (httpOnly cookie)
- **Guest:** No auth required for public endpoints

## Error Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  }
}
```

### Error Codes
| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `UNAUTHORIZED` | 401 | Missing/invalid token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

## Rate Limits
| Endpoint Group | Limit |
|----------------|-------|
| Auth (login, register) | 5/min |
| Public (products, content) | 60/min |
| User (orders, account) | 30/min |
| Checkout (payment) | 10/min |

---

## Endpoints

### Products
#### GET /products
**Query:** `category`, `page`, `limit`, `sort`
**Response:**
```json
{
  "data": [
    {
      "id": "xps-premium",
      "name": "XPS Premium",
      "slug": "xps-premium",
      "description": "Factory-direct premium mattress",
      "price": 4999,
      "currency": "SAR",
      "images": ["https://cdn.stayromax.com/xps-1.jpg"],
      "specs": {
        "height": "28cm",
        "firmness": "medium-firm",
        "layers": 5,
        "certifications": ["OEKO-TEX", "CertiPUR-US"]
      },
      "inStock": true,
      "trialDays": 100,
      "warrantyYears": 10
    }
  ],
  "pagination": { "page": 1, "limit": 12, "total": 15, "pages": 2 }
}
```

#### GET /products/:slug
**Response:** Single product with full specs, reviews, FAQs

### Cart
#### GET /cart
**Auth:** Required (or guest token)
**Response:**
```json
{
  "items": [
    { "productId": "xps-premium", "quantity": 1, "price": 4999, "variant": "king" }
  ],
  "subtotal": 4999,
  "shipping": 0,
  "tax": 749.85,
  "total": 5748.85
}
```

#### POST /cart/items
**Body:** `{ "productId": "xps-premium", "quantity": 1, "variant": "king" }`

#### DELETE /cart/items/:productId

### Checkout
#### POST /checkout/session
**Body:**
```json
{
  "items": [{ "productId": "xps-premium", "quantity": 1, "variant": "king" }],
  "shipping": { "firstName": "Ahmed", "lastName": "Al-Rashid", "phone": "+966501234567", "address": "123 King Fahd Rd", "city": "Riyadh", "postalCode": "12211", "country": "SA" },
  "paymentMethod": "mada",
  "email": "ahmed@example.com"
}
```
**Response:** `{ "sessionId": "cs_...", "url": "https://checkout.stripe.com/..." }`

#### GET /checkout/session/:id
**Response:** Order details after payment

### Orders
#### GET /orders
**Auth:** Required
**Query:** `page`, `limit`, `status`
**Response:** Paginated orders

#### GET /orders/:id
**Auth:** Required (owner)
**Response:** Full order with timeline, tracking, warranty info

#### POST /orders/:id/warranty
**Body:** `{ "serialNumber": "XPS-2024-001234" }`

### Authentication
#### POST /auth/register
**Body:** `{ "email": "user@example.com", "password": "secure123", "name": "Ahmed" }`
**Response:** `{ "user": {...}, "accessToken": "...", "refreshToken": "..." }`

#### POST /auth/login
**Body:** `{ "email": "user@example.com", "password": "secure123" }`

#### POST /auth/refresh
**Cookie:** `refreshToken`
**Response:** `{ "accessToken": "..." }`

#### POST /auth/forgot-password
**Body:** `{ "email": "user@example.com" }`

#### POST /auth/reset-password
**Body:** `{ "token": "...", "password": "newpass123" }`

### User
#### GET /user/profile
**Auth:** Required

#### PATCH /user/profile
**Body:** `{ "name": "Ahmed", "phone": "+966501234567" }`

#### GET /user/addresses
#### POST /user/addresses
#### PATCH /user/addresses/:id
#### DELETE /user/addresses/:id

---

## Webhooks
| Event | Payload |
|-------|---------|
| `order.created` | Order object |
| `order.paid` | Order + payment info |
| `order.shipped` | Order + tracking |
| `order.delivered` | Order |
| `warranty.registered` | Warranty object |

---

## Types (Shared)
```typescript
// packages/shared/types.ts
interface Product { id: string; name: string; slug: string; price: number; currency: string; images: string[]; specs: ProductSpecs; inStock: boolean; trialDays: number; warrantyYears: number; }
interface CartItem { productId: string; quantity: number; variant: string; price: number; }
interface ShippingAddress { firstName: string; lastName: string; phone: string; address: string; city: string; postalCode: string; country: string; }
interface Order { id: string; status: 'pending'|'paid'|'shipped'|'delivered'|'cancelled'; items: CartItem[]; shipping: ShippingAddress; subtotal: number; shippingCost: number; tax: number; total: number; createdAt: string; trackingUrl?: string; }
```