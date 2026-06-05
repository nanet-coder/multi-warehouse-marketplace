import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" | "seller" = "user"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Product Router", () => {
  it("should retrieve product by ID", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const product = await caller.product.getById(1);
    expect(product).toBeDefined();
  });

  it("should search products", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const results = await caller.product.search({
      query: "laptop",
      limit: 10,
      offset: 0,
    });

    expect(Array.isArray(results)).toBe(true);
  });

  it("should list products by category", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.product.listByCategory({
      categoryId: 1,
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(products)).toBe(true);
  });
});

describe("Warehouse Router", () => {
  it("should list all warehouses", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const warehouses = await caller.warehouse.list();
    expect(Array.isArray(warehouses)).toBe(true);
  });

  it("should get warehouse by ID", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const warehouse = await caller.warehouse.getById(1);
    expect(warehouse).toBeDefined();
  });

  it("should get warehouse stock info", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const stockInfo = await caller.warehouse.getStockInfo(1);
    expect(stockInfo).toBeDefined();
  });
});

describe("Category Router", () => {
  it("should list all categories", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const categories = await caller.category.list();
    expect(Array.isArray(categories)).toBe(true);
  });

  it("should get category by ID", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const category = await caller.category.getById(1);
    expect(category).toBeDefined();
  });

  it("should not allow non-admin to create category", async () => {
    const { ctx } = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.category.create({
        name: "Test Category",
        slug: "test-category",
        description: "Test",
      });
      expect.fail("Should have thrown error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});

describe("Cart Router", () => {
  it("should list cart items for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const items = await caller.cart.list();
    expect(Array.isArray(items)).toBe(true);
  });

  it("should add item to cart", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.cart.add({
      productId: 1,
      quantity: 2,
    });

    expect(result).toBeDefined();
  });

  it("should remove item from cart", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.cart.remove(1);
    expect(result.success).toBe(true);
  });

  it("should clear cart", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.cart.clear();
    expect(result.success).toBe(true);
  });
});

describe("Order Router", () => {
  it("should get customer orders", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const orders = await caller.order.getCustomerOrders({
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(orders)).toBe(true);
  });

  it("should not allow unauthenticated user to get orders", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    try {
      await caller.order.getCustomerOrders({
        limit: 20,
        offset: 0,
      });
      expect.fail("Should have thrown error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});

describe("Delivery Router", () => {
  it("should get delivery by order ID", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const delivery = await caller.delivery.getByOrderId(1);
    expect(delivery === null || delivery !== undefined).toBe(true);
  });
});

describe("Notification Router", () => {
  it("should list user notifications", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const notifications = await caller.notification.list({
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(notifications)).toBe(true);
  });

  it("should mark notification as read", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notification.markAsRead(1);
    expect(result.success).toBe(true);
  });
});

describe("Address Router", () => {
  it("should list user addresses", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const addresses = await caller.address.list();
    expect(Array.isArray(addresses)).toBe(true);
  });
});

describe("Auth Router", () => {
  it("should get current user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
  });

  it("should logout user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
