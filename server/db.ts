import { eq, and, or, gte, lte, desc, asc, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  sellerProfiles,
  warehouses,
  categories,
  products,
  warehouseInventory,
  orders,
  orderItems,
  deliveries,
  deliveryHistory,
  notifications,
  cartItems,
  reviews,
  addresses,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "phone", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== Seller Profile Queries =====

export async function getSellerProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createSellerProfile(data: {
  userId: number;
  storeName: string;
  description?: string;
  logo?: string;
  banner?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(sellerProfiles).values(data);
  return result;
}

// ===== Warehouse Queries =====

export async function getAllWarehouses() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(warehouses);
}

export async function getWarehouseById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(warehouses)
    .where(eq(warehouses.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== Category Queries =====

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(categories);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createCategory(data: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(categories).values(data);
}

// ===== Product Queries =====

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.status, "active")))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getProductsByCategory(categoryId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(and(eq(products.categoryId, categoryId), eq(products.status, "active")))
    .orderBy(desc(products.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function searchProducts(query: string, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(
      and(
        or(
          like(products.name, `%${query}%`),
          like(products.description, `%${query}%`)
        ),
        eq(products.status, "active")
      )
    )
    .orderBy(desc(products.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getSellerProducts(sellerId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(products)
    .where(eq(products.sellerId, sellerId))
    .orderBy(desc(products.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createProduct(data: {
  sellerId: number;
  categoryId: number;
  name: string;
  slug: string;
  description?: string;
  price: string;
  discountPrice?: string;
  image?: string;
  images?: unknown;
  sku?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(products).values(data);
}

export async function updateProduct(
  id: number,
  data: Partial<{
    name: string;
    description: string;
    price: string;
    discountPrice: string;
    image: string;
    images: unknown;
    status: "active" | "inactive" | "archived";
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(products).set(data).where(eq(products.id, id));
}

// ===== Inventory Queries =====

export async function getWarehouseInventory(warehouseId: number, productId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(warehouseInventory)
    .where(
      and(
        eq(warehouseInventory.warehouseId, warehouseId),
        eq(warehouseInventory.productId, productId)
      )
    )
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllWarehouseInventory(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(warehouseInventory)
    .where(eq(warehouseInventory.productId, productId));
}

export async function updateInventory(
  warehouseId: number,
  productId: number,
  stockQuantity?: number,
  reservedQuantity?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { updatedAt: new Date() };
  if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
  if (reservedQuantity !== undefined) updateData.reservedQuantity = reservedQuantity;

  return await db
    .update(warehouseInventory)
    .set(updateData)
    .where(
      and(
        eq(warehouseInventory.warehouseId, warehouseId),
        eq(warehouseInventory.productId, productId)
      )
    );
}

export async function createInventory(data: {
  warehouseId: number;
  productId: number;
  stockQuantity?: number;
  reservedQuantity?: number;
  reorderLevel?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(warehouseInventory).values(data);
}

// ===== Order Queries =====

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getOrderByNumber(orderNumber: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getCustomerOrders(customerId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getWarehouseOrders(warehouseId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(orders)
    .where(eq(orders.warehouseId, warehouseId))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createOrder(data: {
  customerId: number;
  warehouseId: number;
  orderNumber: string;
  totalPrice: string;
  status?: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  shippingAddress: string;
  shippingCity?: string;
  shippingPhone?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(orders).values(data);
}

export async function updateOrderStatus(id: number, status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, id));
}

// ===== Order Items Queries =====

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
}

export async function createOrderItem(data: {
  orderId: number;
  productId: number;
  quantity: number;
  price: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(orderItems).values(data);
}

// ===== Delivery Queries =====

export async function getDeliveryByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.orderId, orderId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createDelivery(data: {
  orderId: number;
  warehouseId: number;
  driverId?: number;
  status?: "pending" | "processing" | "shipped" | "delivered";
  estimatedDeliveryDate?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(deliveries).values(data);
}

export async function updateDeliveryStatus(id: number, status: "pending" | "processing" | "shipped" | "delivered") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(deliveries)
    .set({ status, updatedAt: new Date() })
    .where(eq(deliveries.id, id));
}

export async function addDeliveryHistory(data: {
  deliveryId: number;
  status: "pending" | "processing" | "shipped" | "delivered";
  latitude?: string;
  longitude?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(deliveryHistory).values(data);
}

// ===== Notification Queries =====

export async function getUserNotifications(userId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createNotification(data: {
  userId: number;
  type: "order" | "inventory" | "delivery" | "system";
  title: string;
  message?: string;
  relatedOrderId?: number;
  relatedDeliveryId?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(notifications).values(data);
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.id, id));
}

// ===== Cart Queries =====

export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, userId));
}

export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(cartItems).values({ userId, productId, quantity });
}

export async function updateCartItem(id: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(cartItems)
    .set({ quantity, updatedAt: new Date() })
    .where(eq(cartItems.id, id));
}

export async function removeCartItem(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(cartItems).where(eq(cartItems.id, id));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// ===== Address Queries =====

export async function getUserAddresses(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault));
}

export async function getDefaultAddress(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(addresses)
    .where(and(eq(addresses.userId, userId), eq(addresses.isDefault, true)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createAddress(data: {
  userId: number;
  label?: string;
  address: string;
  city: string;
  phone: string;
  latitude?: string;
  longitude?: string;
  isDefault?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(addresses).values(data);
}

export async function updateAddress(
  id: number,
  data: Partial<{
    label: string;
    address: string;
    city: string;
    phone: string;
    latitude: string;
    longitude: string;
    isDefault: boolean;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(addresses).set(data).where(eq(addresses.id, id));
}

// ===== Review Queries =====

export async function getProductReviews(productId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createReview(data: {
  productId: number;
  userId: number;
  orderId?: number;
  rating: number;
  title?: string;
  comment?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(reviews).values(data);
}
