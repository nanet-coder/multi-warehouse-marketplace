import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, sellerProcedure, adminProcedure } from "./_core/procedures";
import * as db from "./db";
import { selectBestWarehouse, getWarehouseStockInfo } from "./services/orderRoutingService";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// ===== Auth Router =====
const authRouter = router({
  me: publicProcedure.query((opts) => opts.ctx.user),
  logout: publicProcedure.mutation(({ ctx }) => {
    const COOKIE_NAME = "manus_session";
    ctx.res.clearCookie(COOKIE_NAME, {
      secure: true,
      sameSite: "none",
      httpOnly: true,
      path: "/",
    });
    return { success: true };
  }),
});

// ===== Warehouse Router =====
const warehouseRouter = router({
  list: publicProcedure.query(async () => {
    return await db.getAllWarehouses();
  }),

  getById: publicProcedure.input(z.number()).query(async ({ input }) => {
    return await db.getWarehouseById(input);
  }),

  getStockInfo: publicProcedure
    .input(z.number())
    .query(async ({ input }) => {
      return await getWarehouseStockInfo(input);
    }),
});

// ===== Category Router =====
const categoryRouter = router({
  list: publicProcedure.query(async () => {
    return await db.getAllCategories();
  }),

  getById: publicProcedure.input(z.number()).query(async ({ input }) => {
    return await db.getCategoryById(input);
  }),

  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        image: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await db.createCategory(input);
    }),
});

// ===== Product Router =====
const productRouter = router({
  getById: publicProcedure.input(z.number()).query(async ({ input }) => {
    return await db.getProductById(input);
  }),

  listByCategory: publicProcedure
    .input(
      z.object({
        categoryId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await db.getProductsByCategory(
        input.categoryId,
        input.limit,
        input.offset
      );
    }),

  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return await db.searchProducts(input.query, input.limit, input.offset);
    }),

  getSellerProducts: sellerProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      return await db.getSellerProducts(ctx.user!.id, input.limit, input.offset);
    }),

  create: sellerProcedure
    .input(
      z.object({
        categoryId: z.number(),
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        price: z.string(),
        discountPrice: z.string().optional(),
        image: z.string().optional(),
        sku: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await db.createProduct({
        ...input,
        sellerId: ctx.user!.id,
      });
      return result;
    }),

  update: sellerProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        discountPrice: z.string().optional(),
        image: z.string().optional(),
        status: z.enum(["active", "inactive", "archived"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      const product = await db.getProductById(id);
      if (!product || product.sellerId !== ctx.user!.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.updateProduct(id, updateData);
    }),
});

// ===== Cart Router =====
const cartRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const items = await db.getCartItems(ctx.user!.id);
    const itemsWithProducts = await Promise.all(
      items.map(async (item) => {
        const product = await db.getProductById(item.productId);
        return { ...item, product };
      })
    );
    return itemsWithProducts;
  }),

  add: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.addToCart(ctx.user!.id, input.productId, input.quantity);
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        quantity: z.number().min(1),
      })
    )
    .mutation(async ({ input }) => {
      return await db.updateCartItem(input.id, input.quantity);
    }),

  remove: protectedProcedure
    .input(z.number())
    .mutation(async ({ input }) => {
      return await db.removeCartItem(input);
    }),

  clear: protectedProcedure.mutation(async ({ ctx }) => {
    return await db.clearCart(ctx.user!.id);
  }),
});

// ===== Order Router =====
const orderRouter = router({
  getById: protectedProcedure.input(z.number()).query(async ({ ctx, input }) => {
    const order = await db.getOrderById(input);
    if (!order) return null;
    if (
      order.customerId !== ctx.user!.id &&
      ctx.user!.role !== "admin"
    ) {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return order;
  }),

  getCustomerOrders: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      return await db.getCustomerOrders(
        ctx.user!.id,
        input.limit,
        input.offset
      );
    }),

  create: protectedProcedure
    .input(
      z.object({
        shippingAddress: z.string().min(1),
        shippingCity: z.string().min(1),
        shippingPhone: z.string().min(1),
        customerLat: z.number(),
        customerLon: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const cartItems = await db.getCartItems(ctx.user!.id);
      if (!cartItems.length) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cart is empty",
        });
      }

      let totalPrice = "0";
      let selectedWarehouse: number | null = null;

      for (const item of cartItems) {
        const product = await db.getProductById(item.productId);
        if (!product) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: `Product ${item.productId} not found`,
          });
        }

        if (!selectedWarehouse) {
          selectedWarehouse = await selectBestWarehouse(
            item.productId,
            item.quantity,
            input.customerLat,
            input.customerLon
          );
          if (!selectedWarehouse) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "No warehouse available with sufficient stock",
            });
          }
        }

        const itemPrice = parseFloat(product.price.toString()) * item.quantity;
        totalPrice = (parseFloat(totalPrice) + itemPrice).toString();
      }

      const orderNumber = `ORD-${Date.now()}-${nanoid(6)}`;
      const orderResult = await db.createOrder({
        customerId: ctx.user!.id,
        warehouseId: selectedWarehouse!,
        orderNumber,
        totalPrice,
        shippingAddress: input.shippingAddress,
        shippingCity: input.shippingCity,
        shippingPhone: input.shippingPhone,
      });

      // Retrieve the created order to get its ID
      const createdOrder = await db.getOrderByNumber(orderNumber);
      const orderId = createdOrder?.id || 1;

      for (const item of cartItems) {
        const product = await db.getProductById(item.productId);
        if (!product) continue;

        await db.createOrderItem({
          orderId,
          productId: item.productId,
          quantity: item.quantity,
          price: product.price.toString(),
        });

        const inv = await db.getWarehouseInventory(selectedWarehouse!, item.productId);
        if (inv) {
          const newReserved = (inv.reservedQuantity ?? 0) + item.quantity;
          await db.updateInventory(
            selectedWarehouse!,
            item.productId,
            undefined,
            newReserved
          );
        }
      }

      const estimatedDate = new Date();
      estimatedDate.setDate(estimatedDate.getDate() + 3);
      await db.createDelivery({
        orderId,
        warehouseId: selectedWarehouse!,
        status: "pending",
        estimatedDeliveryDate: estimatedDate,
      });

      await db.clearCart(ctx.user!.id);

      await db.createNotification({
        userId: 1,
        type: "order",
        title: "New Order Received",
        message: `Order ${orderNumber} has been placed`,
        relatedOrderId: orderId,
      });

      return { success: true, orderNumber };
    }),
});

// ===== Delivery Router =====
const deliveryRouter = router({
  getByOrderId: protectedProcedure
    .input(z.number())
    .query(async ({ ctx, input }) => {
      const delivery = await db.getDeliveryByOrderId(input);
      if (!delivery) return null;

      const order = await db.getOrderById(input);
      if (
        order?.customerId !== ctx.user!.id &&
        ctx.user!.role !== "admin"
      ) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return delivery;
    }),

  updateStatus: adminProcedure
    .input(
      z.object({
        deliveryId: z.number(),
        status: z.enum(["pending", "processing", "shipped", "delivered"]),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await db.updateDeliveryStatus(input.deliveryId, input.status);
      await db.addDeliveryHistory({
        deliveryId: input.deliveryId,
        status: input.status,
        latitude: input.latitude?.toString(),
        longitude: input.longitude?.toString(),
        notes: input.notes,
      });
      return { success: true };
    }),
});

// ===== Notification Router =====
const notificationRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      return await db.getUserNotifications(
        ctx.user!.id,
        input.limit,
        input.offset
      );
    }),

  markAsRead: protectedProcedure
    .input(z.number())
    .mutation(async ({ input }) => {
      return await db.markNotificationAsRead(input);
    }),
});

// ===== Address Router =====
const addressRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserAddresses(ctx.user!.id);
  }),

  create: protectedProcedure
    .input(
      z.object({
        label: z.string().optional(),
        address: z.string().min(1),
        city: z.string().min(1),
        phone: z.string().min(1),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        isDefault: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.createAddress({
        userId: ctx.user!.id,
        label: input.label,
        address: input.address,
        city: input.city,
        phone: input.phone,
        latitude: input.latitude?.toString(),
        longitude: input.longitude?.toString(),
        isDefault: input.isDefault,
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        label: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        phone: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        isDefault: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, latitude, longitude, ...updateData } = input;
      const dataWithCoords: any = { ...updateData };
      if (latitude !== undefined) dataWithCoords.latitude = latitude.toString();
      if (longitude !== undefined) dataWithCoords.longitude = longitude.toString();
      return await db.updateAddress(id, dataWithCoords);
    }),
});

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  warehouse: warehouseRouter,
  category: categoryRouter,
  product: productRouter,
  cart: cartRouter,
  order: orderRouter,
  delivery: deliveryRouter,
  notification: notificationRouter,
  address: addressRouter,
});

export type AppRouter = typeof appRouter;
