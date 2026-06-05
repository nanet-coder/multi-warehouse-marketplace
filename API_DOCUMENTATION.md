# Multi-Warehouse Marketplace API Documentation

Complete API reference for the Multi-Warehouse Marketplace platform. All endpoints use tRPC protocol at `/api/trpc`.

## Base URL

```
https://your-domain.com/api/trpc
```

## Authentication

All protected endpoints require a valid session cookie (`manus_session`). Authentication is handled via Manus OAuth 2.0.

## Response Format

All responses follow the tRPC standard format:

```json
{
  "result": {
    "data": {...}
  }
}
```

## Error Handling

Errors are returned with appropriate HTTP status codes and error messages:

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "User not authenticated"
  }
}
```

Common error codes:
- `UNAUTHORIZED` - User not authenticated
- `FORBIDDEN` - User lacks required permissions
- `NOT_FOUND` - Resource not found
- `BAD_REQUEST` - Invalid input parameters
- `INTERNAL_SERVER_ERROR` - Server error

---

## Public Endpoints

### Products

#### Get Product by ID
```
GET /api/trpc/product.getById?input={"json":1}
```
**Parameters:**
- `json` (number) - Product ID

**Response:**
```json
{
  "id": 1,
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": "999.99",
  "image": "/manus-storage/...",
  "categoryId": 1,
  "sellerId": 1,
  "stock": 50,
  "rating": 4.5,
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Search Products
```
GET /api/trpc/product.search?input={"json":{"query":"laptop","limit":20,"offset":0}}
```
**Parameters:**
- `query` (string) - Search query
- `limit` (number, default: 20) - Results per page
- `offset` (number, default: 0) - Pagination offset

**Response:** Array of products

#### List Products by Category
```
GET /api/trpc/product.listByCategory?input={"json":{"categoryId":1,"limit":20,"offset":0}}
```
**Parameters:**
- `categoryId` (number) - Category ID
- `limit` (number, default: 20) - Results per page
- `offset` (number, default: 0) - Pagination offset

**Response:** Array of products

### Categories

#### List All Categories
```
GET /api/trpc/category.list
```
**Response:**
```json
[
  {
    "id": 1,
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic devices",
    "image": "/manus-storage/..."
  }
]
```

#### Get Category by ID
```
GET /api/trpc/category.getById?input={"json":1}
```
**Parameters:**
- `json` (number) - Category ID

**Response:** Category object

### Warehouses

#### List All Warehouses
```
GET /api/trpc/warehouse.list
```
**Response:**
```json
[
  {
    "id": 1,
    "name": "Warehouse 1 - Central",
    "code": "WH001",
    "address": "Street 63, Phnom Penh",
    "latitude": "11.55640000",
    "longitude": "104.92820000",
    "capacity": 5000,
    "phone": "+855 23 999 001"
  }
]
```

#### Get Warehouse by ID
```
GET /api/trpc/warehouse.getById?input={"json":1}
```
**Parameters:**
- `json` (number) - Warehouse ID

**Response:** Warehouse object

#### Get Warehouse Stock Info
```
GET /api/trpc/warehouse.getStockInfo?input={"json":1}
```
**Parameters:**
- `json` (number) - Warehouse ID

**Response:**
```json
{
  "warehouseId": 1,
  "totalProducts": 150,
  "totalStock": 5000,
  "lowStockProducts": 12,
  "products": [...]
}
```

---

## Protected Endpoints (Requires Authentication)

### Authentication

#### Get Current User
```
GET /api/trpc/auth.me
```
**Response:**
```json
{
  "id": 1,
  "openId": "user-123",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "customer",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Logout
```
POST /api/trpc/auth.logout
```
**Response:**
```json
{
  "success": true
}
```

### Cart Management

#### List Cart Items
```
GET /api/trpc/cart.list
```
**Response:**
```json
[
  {
    "id": 1,
    "userId": 1,
    "productId": 1,
    "quantity": 2,
    "product": {...}
  }
]
```

#### Add Item to Cart
```
POST /api/trpc/cart.add
```
**Body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```
**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "productId": 1,
  "quantity": 2
}
```

#### Update Cart Item Quantity
```
POST /api/trpc/cart.update
```
**Body:**
```json
{
  "cartItemId": 1,
  "quantity": 3
}
```
**Response:** Updated cart item

#### Remove Item from Cart
```
POST /api/trpc/cart.remove
```
**Body:**
```json
{
  "json": 1
}
```
**Response:**
```json
{
  "success": true
}
```

#### Clear Cart
```
POST /api/trpc/cart.clear
```
**Response:**
```json
{
  "success": true
}
```

### Orders

#### Get Customer Orders
```
GET /api/trpc/order.getCustomerOrders?input={"json":{"limit":20,"offset":0}}
```
**Parameters:**
- `limit` (number, default: 20) - Results per page
- `offset` (number, default: 0) - Pagination offset

**Response:** Array of orders

#### Get Order by ID
```
GET /api/trpc/order.getById?input={"json":1}
```
**Parameters:**
- `json` (number) - Order ID

**Response:** Order object with items

#### Create Order
```
POST /api/trpc/order.create
```
**Body:**
```json
{
  "shippingAddress": "Street 63, Phnom Penh",
  "shippingCity": "Phnom Penh",
  "shippingPhone": "+855 9 123 4567",
  "customerLat": 11.5564,
  "customerLon": 104.9282
}
```
**Response:**
```json
{
  "id": 1,
  "orderNumber": "ORD-1704067200000-abc123",
  "customerId": 1,
  "warehouseId": 1,
  "totalPrice": "1999.98",
  "status": "pending",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

### Deliveries

#### Get Delivery by Order ID
```
GET /api/trpc/delivery.getByOrderId?input={"json":1}
```
**Parameters:**
- `json` (number) - Order ID

**Response:**
```json
{
  "id": 1,
  "orderId": 1,
  "warehouseId": 1,
  "status": "processing",
  "estimatedDeliveryDate": "2026-01-04T00:00:00Z",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

### Notifications

#### List User Notifications
```
GET /api/trpc/notification.list?input={"json":{"limit":20,"offset":0}}
```
**Parameters:**
- `limit` (number, default: 20) - Results per page
- `offset` (number, default: 0) - Pagination offset

**Response:** Array of notifications

#### Mark Notification as Read
```
POST /api/trpc/notification.markAsRead
```
**Body:**
```json
{
  "json": 1
}
```
**Response:**
```json
{
  "success": true
}
```

### Addresses

#### List User Addresses
```
GET /api/trpc/address.list
```
**Response:**
```json
[
  {
    "id": 1,
    "userId": 1,
    "fullName": "John Doe",
    "street": "Street 63",
    "city": "Phnom Penh",
    "postalCode": "12345",
    "phone": "+855 9 123 4567",
    "isDefault": true,
    "createdAt": "2026-01-01T00:00:00Z"
  }
]
```

#### Create Address
```
POST /api/trpc/address.create
```
**Body:**
```json
{
  "fullName": "John Doe",
  "street": "Street 63",
  "city": "Phnom Penh",
  "postalCode": "12345",
  "phone": "+855 9 123 4567",
  "isDefault": true
}
```
**Response:** Created address object

---

## Admin Endpoints

All admin endpoints require `role: "admin"`.

### Categories (Admin)

#### Create Category
```
POST /api/trpc/category.create
```
**Body:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "Electronic devices",
  "image": "/manus-storage/..."
}
```
**Response:** Created category object

---

## Data Models

### Product
```typescript
{
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  image: string;
  categoryId: number;
  sellerId: number;
  stock: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}
```

### Order
```typescript
{
  id: number;
  orderNumber: string;
  customerId: number;
  warehouseId: number;
  totalPrice: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "confirmed" | "cancelled";
  shippingAddress: string;
  shippingCity: string;
  shippingPhone: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Delivery
```typescript
{
  id: number;
  orderId: number;
  warehouseId: number;
  driverId: number | null;
  status: "pending" | "processing" | "shipped" | "delivered";
  estimatedDeliveryDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Warehouse
```typescript
{
  id: number;
  name: string;
  code: string;
  address: string;
  latitude: string;
  longitude: string;
  phone: string;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## Rate Limiting

Currently no rate limiting is enforced. Implement rate limiting for production deployments.

## Pagination

All list endpoints support pagination via `limit` and `offset` parameters:
- `limit`: Number of results per page (default: 20, max: 100)
- `offset`: Number of results to skip (default: 0)

---

## Example Requests

### Search for Products
```bash
curl "https://your-domain.com/api/trpc/product.search?input={\"json\":{\"query\":\"laptop\",\"limit\":10,\"offset\":0}}"
```

### Create an Order
```bash
curl -X POST "https://your-domain.com/api/trpc/order.create" \
  -H "Content-Type: application/json" \
  -d '{
    "shippingAddress": "Street 63, Phnom Penh",
    "shippingCity": "Phnom Penh",
    "shippingPhone": "+855 9 123 4567",
    "customerLat": 11.5564,
    "customerLon": 104.9282
  }'
```

### Get Current User
```bash
curl "https://your-domain.com/api/trpc/auth.me"
```

---

## Support

For API support and issues, please contact the development team or create an issue in the project repository.
