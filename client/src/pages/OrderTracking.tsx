import { useParams, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Package, Truck, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const statusSteps = [
  { status: "pending", label: "Order Placed", icon: Clock },
  { status: "processing", label: "Processing", icon: Package },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: CheckCircle },
];

export default function OrderTracking() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const orderQuery = trpc.order.getById.useQuery(
    parseInt(orderNumber || "0"),
    { enabled: isAuthenticated && !!orderNumber }
  );

  const deliveryQuery = trpc.delivery.getByOrderId.useQuery(
    parseInt(orderNumber || "0"),
    { enabled: isAuthenticated && !!orderNumber }
  );

  const order = orderQuery.data;
  const delivery = deliveryQuery.data;

  if (orderQuery.isLoading) {
    return (
      <div className="container py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-6">Order not found</p>
          <Button onClick={() => navigate("/")} className="btn-primary">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const currentStatusIndex = statusSteps.findIndex(
    (s) => s.status === (delivery?.status || order.status)
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        <Button onClick={() => navigate("/")} className="mb-6">
          ← Back
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <Card className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 style={{ fontSize: "1.875rem" }} className="font-bold">
                    Order {order.orderNumber}
                  </h1>
                  <p className="text-muted-foreground text-sm">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold text-primary">
                    ${parseFloat(order.totalPrice.toString()).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground uppercase">
                    Status
                  </p>
                  <p className="font-bold capitalize mt-1">{order.status}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase">
                    Warehouse
                  </p>
                  <p className="font-bold mt-1">
                    {delivery ? "In Transit" : "Processing"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase">
                    Estimated Delivery
                  </p>
                  <p className="font-bold mt-1">3 days</p>
                </div>
              </div>
            </Card>

            {/* Delivery Timeline */}
            <Card className="p-6">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-6">
                Delivery Progress
              </h2>

              <div className="space-y-4">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;

                  return (
                    <div key={step.status} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center ${
                            isCompleted
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        {index < statusSteps.length - 1 && (
                          <div
                            className={`h-12 w-0.5 my-1 ${
                              isCompleted ? "bg-primary" : "bg-muted"
                            }`}
                          ></div>
                        )}
                      </div>
                      <div className="pb-4">
                        <p
                          className={`font-bold ${
                            isCurrent ? "text-primary" : ""
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {isCurrent
                            ? "In progress"
                            : isCompleted
                              ? "Completed"
                              : "Pending"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Order Items */}
            <Card className="p-6">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
                Order Items
              </h2>

              <div className="space-y-3">
                {order && "items" in order && Array.isArray(order.items) && (order.items as any[]).length > 0 ? (
                  (order.items as any[]).map((item: any) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center p-3 bg-muted rounded"
                    >
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold">
                        $
                        {(
                          parseFloat(item.product?.price.toString() || "0") *
                          item.quantity
                        ).toFixed(2)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">Loading order items...</p>
                )}
              </div>
            </Card>

            {/* Shipping Address */}
            <Card className="p-6">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
                Shipping Address
              </h2>

              <p className="text-sm text-muted-foreground">
                {order.shippingAddress && order.shippingAddress}
                {order.shippingCity && (
                  <>
                    <br />
                    {order.shippingCity}
                  </>
                )}
                {order.shippingPhone && (
                  <>
                    <br />
                    Phone: {order.shippingPhone}
                  </>
                )}
              </p>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-4 space-y-4">
              <h3 className="font-bold">Order Details</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Number</span>
                  <span className="font-medium">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Date</span>
                  <span className="font-medium">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">{order.status}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>
                    $
                    {(
                      parseFloat(order.totalPrice.toString()) * 0.9 * 0.909
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>
                    $
                    {(
                      parseFloat(order.totalPrice.toString()) * 0.1 * 0.909
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    $
                    {(parseFloat(order.totalPrice.toString()) * 0.091).toFixed(
                      2
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-border pt-2">
                  <span>Total</span>
                  <span className="text-primary">
                    ${parseFloat(order.totalPrice.toString()).toFixed(2)}
                  </span>
                </div>
              </div>

              <Button onClick={() => navigate("/")} className="w-full btn-secondary">
                Continue Shopping
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
