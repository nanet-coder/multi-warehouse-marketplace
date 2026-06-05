# Multi-Warehouse Marketplace Platform

A sophisticated, production-ready e-commerce and warehouse management platform built for Phnom Penh, Cambodia. Features elegant UI, multi-warehouse inventory management, automatic order routing, and comprehensive role-based dashboards.

## 🎯 Platform Features

### 1. **Product Catalog & Shopping**
- Browse products by category with search and filtering
- Detailed product pages with warehouse stock information
- Shopping cart with quantity management
- Multi-step checkout process (address → payment → confirmation)
- Order history and tracking

### 2. **Multi-Warehouse Inventory Management**
- 4 strategically located warehouses across Phnom Penh
- Real-time stock tracking per product per warehouse
- Automated inventory updates on order placement
- Low stock alerts and inventory management dashboard

### 3. **Intelligent Order Routing**
- Automatic warehouse selection based on:
  - Product stock availability
  - Distance to customer (Haversine formula)
  - Warehouse load balancing
- No manual assignment required
- Optimized delivery routes

### 4. **Real-Time Delivery Tracking**
- Four-stage delivery pipeline:
  - **Pending**: Order received, awaiting processing
  - **Processing**: Order being prepared at warehouse
  - **Shipped**: Order in transit to customer
  - **Delivered**: Order successfully delivered
- Real-time status updates
- Estimated delivery dates

### 5. **Role-Based Access Control**
Three distinct user roles with separate interfaces:

#### **Customer Interface**
- Browse and search products
- Manage shopping cart
- Place orders
- Track deliveries
- View order history
- Manage addresses

#### **Seller Dashboard**
- Product management (CRUD)
- Order monitoring
- Warehouse stock levels
- Revenue analytics
- Inventory alerts

#### **Admin Dashboard**
- System overview and analytics
- Warehouse management
- User management
- Order statistics
- Revenue trends
- System health monitoring

### 6. **Google Maps Integration**
- Warehouse location visualization
- Delivery route mapping
- Distance calculations
- Geographic-based order routing

### 7. **Notification System**
- Order placement alerts
- Stock level notifications
- Delivery status updates
- System alerts for admins
- Real-time push notifications

### 8. **User Authentication**
- Manus OAuth integration
- Secure session management
- Role-based authorization
- Protected API endpoints

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- tRPC for type-safe API calls
- Wouter for routing
- Sonner for notifications
- Lucide React for icons

**Backend:**
- Express.js server
- tRPC for API procedures
- MySQL database with Drizzle ORM
- Node.js runtime

**Database Schema:**
- **users** - User accounts with roles
- **products** - Product catalog
- **categories** - Product categories
- **warehouses** - Warehouse locations and capacity
- **inventory** - Stock levels per warehouse
- **orders** - Customer orders
- **order_items** - Order line items
- **deliveries** - Delivery tracking
- **cart_items** - Shopping cart
- **addresses** - Customer addresses
- **notifications** - User notifications
- **sellers** - Seller profiles

### Warehouse Locations (Phnom Penh)

1. **Warehouse 1 - Central**
   - Location: Street 63, Sangkat Boeung Keng Kang I, Khan Chamkarmon
   - Coordinates: 11.5564°N, 104.9282°E
   - Capacity: 5,000 units

2. **Warehouse 2 - North**
   - Location: Street 271, Sangkat Phsar Doeum, Khan Tuol Kork
   - Coordinates: 11.5923°N, 104.9265°E
   - Capacity: 4,000 units

3. **Warehouse 3 - South**
   - Location: Street 143, Sangkat Chrang Chamreh, Khan Pur Senchey
   - Coordinates: 11.5082°N, 104.9265°E
   - Capacity: 3,500 units

4. **Warehouse 4 - East**
   - Location: Street 2004, Sangkat Kakab, Khan Pur Senchey
   - Coordinates: 11.5282°N, 104.9582°E
   - Capacity: 4,500 units

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
pnpm install

# Generate database migrations
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate

# Seed warehouse data
node server/seed-warehouses.mjs
```

### Development

```bash
# Start development server
pnpm dev

# Run tests
pnpm test

# Type checking
pnpm check

# Format code
pnpm format
```

### Production Build

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## 📋 API Routes

### Public Routes
- `GET /api/trpc/product.getById` - Get product details
- `GET /api/trpc/product.search` - Search products
- `GET /api/trpc/product.listByCategory` - List products by category
- `GET /api/trpc/category.list` - List all categories
- `GET /api/trpc/warehouse.list` - List all warehouses

### Protected Routes (Authenticated Users)
- `POST /api/trpc/cart.add` - Add item to cart
- `POST /api/trpc/cart.remove` - Remove item from cart
- `GET /api/trpc/cart.list` - List cart items
- `POST /api/trpc/order.create` - Create new order
- `GET /api/trpc/order.getCustomerOrders` - Get user's orders
- `GET /api/trpc/delivery.getByOrderId` - Track delivery
- `GET /api/trpc/notification.list` - List notifications
- `POST /api/trpc/address.create` - Save address

### Admin Routes
- `POST /api/trpc/category.create` - Create category
- `GET /api/trpc/warehouse.getStockInfo` - View warehouse stock
- All user management endpoints

## 🎨 Design System

### Color Palette
- **Primary**: #ff6b35 (Orange)
- **Secondary**: #004e89 (Navy)
- **Accent**: #f7b801 (Gold)
- **Success**: #06a77d (Green)
- **Warning**: #d62828 (Red)
- **Neutral**: #f5f5f5 to #1a1a1a

### Typography
- **Headings**: Poppins (600-700 weight)
- **Body**: Inter (400-500 weight)
- **Monospace**: Courier New

### Spacing & Layout
- Base unit: 4px
- Container max-width: 1200px
- Responsive breakpoints: 640px, 768px, 1024px, 1280px

## 📊 Order Routing Algorithm

The intelligent order routing system selects the optimal warehouse based on:

1. **Stock Availability** (Primary)
   - Ensures product is in stock
   - Checks minimum quantity required

2. **Distance** (Secondary)
   - Calculates distance using Haversine formula
   - Prioritizes nearest warehouse

3. **Load Balancing** (Tertiary)
   - Distributes orders across warehouses
   - Prevents single warehouse overload

```typescript
// Example: Order for customer at (11.55, 104.92)
// Product: Laptop (ID: 5)
// Quantity: 2

// System checks:
// - Warehouse 1: 5 units, 0.5km away ✓
// - Warehouse 2: 0 units (out of stock) ✗
// - Warehouse 3: 3 units, 5km away ✓
// - Warehouse 4: 2 units, 3km away ✓

// Result: Warehouse 1 selected (closest + in stock)
```

## 🔐 Security Features

- **Authentication**: Manus OAuth 2.0
- **Authorization**: Role-based access control (RBAC)
- **Data Protection**: HTTPS/TLS encryption
- **Input Validation**: Zod schema validation
- **SQL Injection Prevention**: Parameterized queries via Drizzle ORM
- **CSRF Protection**: Secure session cookies

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: 640px, 768px, 1024px, 1280px
- Touch-friendly interactions
- Optimized for all screen sizes

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/features.test.ts

# Watch mode
pnpm test --watch
```

Test coverage includes:
- Product operations
- Warehouse management
- Cart operations
- Order creation and routing
- Delivery tracking
- Notification system
- Authentication flows

## 📈 Performance Optimization

- Database indexes on frequently queried columns
- Lazy loading for product images
- Caching of warehouse data
- Optimized query pagination
- CDN-ready static asset structure

## 🚨 Error Handling

- Comprehensive error messages
- User-friendly error pages
- API error standardization
- Logging and monitoring
- Graceful degradation

## 📝 Database Migrations

All schema changes are tracked via Drizzle migrations:

```bash
# Generate new migration
pnpm drizzle-kit generate

# View pending migrations
ls drizzle/migrations/

# Apply migrations
pnpm drizzle-kit migrate
```

## 🔄 Deployment

The platform is optimized for cloud deployment:

- **Build**: `pnpm build`
- **Start**: `pnpm start`
- **Environment**: Node.js 18+
- **Database**: MySQL 5.7+ or TiDB compatible
- **Runtime**: Cloud Run, Heroku, Railway, Render, etc.

## 📞 Support & Documentation

- API documentation: `/api/trpc`
- Component showcase: `/components`
- Database schema: `drizzle/schema.ts`
- Type definitions: `shared/types.ts`

## 📄 License

MIT License - See LICENSE file for details

## 🎉 Features Roadmap

- [ ] Payment gateway integration (Stripe)
- [ ] Advanced analytics and reporting
- [ ] Seller ratings and reviews
- [ ] Promotional campaigns and discounts
- [ ] Bulk order management
- [ ] API for third-party integrations
- [ ] Mobile app (React Native)
- [ ] Real-time chat support
- [ ] Wishlist functionality
- [ ] Product recommendations

---

**Built with ❤️ for Phnom Penh, Cambodia**
