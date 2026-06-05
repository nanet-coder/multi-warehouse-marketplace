import { TRPCError } from "@trpc/server";
import { publicProcedure } from "./trpc";

/**
 * Protected procedure - requires authentication
 * Available to all authenticated users (customer, seller, admin)
 */
export const protectedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx });
});

/**
 * Seller procedure - requires seller or admin role
 */
export const sellerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user || (ctx.user.role !== "seller" && ctx.user.role !== "admin")) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Seller access required" });
  }
  return next({ ctx });
})

/**
 * Admin procedure - requires admin role
 */
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user || ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
})

/**
 * Customer procedure - requires customer role
 */
export const customerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user || ctx.user.role !== "customer") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Customer access required" });
  }
  return next({ ctx });
});
