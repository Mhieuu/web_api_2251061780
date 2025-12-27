# API Documentation

Base URL: http://localhost:3000/api

Auth: Bearer JWT for protected endpoints. Public endpoints noted.

Response format (all):
```
{
  "success": true/false,
  "message": "Message",
  "data": {} | [] | null,
  "errors": {} // optional for validation
}
```

## Auth
- POST /api/auth/register
  - Body: { email, password (>=6), full_name, phone_number?, address?, city?, postal_code?, role? (CUSTOMER|ADMIN) }
  - 201 on success, 409 if email exists.
- POST /api/auth/login
  - Body: { email, password }
  - 200 returns { token, customer, student_id: "2251061780" }.
- GET /api/auth/me (auth)
  - Returns current customer info, student_id included.

## Customers (auth; admin where noted)
- GET /api/customers (admin)
  - Query: page, limit, sort (created_at|full_name|email), order (asc|desc), search.
- GET /api/customers/:id (admin or self)
- PUT /api/customers/:id (admin or self)
  - Body: { full_name?, phone_number?, address?, city?, postal_code?, is_active?, role? (admin only) }

## Products
- GET /api/products
  - Query: page, limit, sort (created_at|name|price|rating), order, search, category, brand, available_only.
- GET /api/products/:id
- GET /api/products/search
  - Query: q, category, brand, min_price, max_price, page, limit.
- POST /api/products (admin)
  - Body: { name, price, category, stock, description?, brand?, image_url?, rating?, review_count?, is_available? }
- PUT /api/products/:id (admin)
  - Same fields; cannot set stock <0.
- DELETE /api/products/:id (admin)
  - 400 if product exists in any non-delivered/non-cancelled order.

## Orders (auth)
- POST /api/orders
  - Body: { items: [{ product_id, quantity>0 }], shipping_addr, payment_method? }
  - Validates stock and decrements on create; computes subtotal, shipping_fee, total.
- GET /api/orders/admin/all (admin)
  - Query: page, limit, status.
- GET /api/orders/customers/:id
  - Customer can view own; admin any. Query: page, limit, status.
- GET /api/orders/:id
  - Customer can view own; admin any.
- PUT /api/orders/:id/status (auth: owner or admin)
  - Body: { status } where status in [pending, confirmed, processing, shipped, delivered, cancelled]. If cancel, stock is restored.
- POST /api/orders/:id/pay (auth: owner or admin)
  - Body: { payment_method } sets payment_status=paid.

## Error handling
- Validation → 400; Auth → 401; Forbidden → 403; Not found → 404; Conflict/dup → 409; Server → 500.

## Sample register
```
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "Password123!",
  "full_name": "Nguyen Van A",
  "phone_number": "0123456789",
  "address": "123 Duong ABC",
  "city": "Hanoi",
  "postal_code": "100000"
}
```

## Sample login
```
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

## Sample create order
```
POST /api/orders
Authorization: Bearer <token>
{
  "shipping_addr": "123 ABC, Hanoi",
  "items": [
    { "product_id": 1, "quantity": 1 },
    { "product_id": 5, "quantity": 2 }
  ]
}
```
