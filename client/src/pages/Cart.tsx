import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Trash2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Cart() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const cartQuery = trpc.cart.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const updateMutation = trpc.cart.update.useMutation();
  const removeMutation = trpc.cart.remove.useMutation();
  const clearMutation = trpc.cart.clear.useMutation();

  const cartItems = cartQuery.data || [];

  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    try {
      await updateMutation.mutateAsync({ id: itemId, quantity });
      cartQuery.refetch();
    } catch (error) {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      await removeMutation.mutateAsync(itemId);
      cartQuery.refetch();
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  const handleClear = async () => {
    if (!confirm("Clear entire cart?")) return;
    try {
      await clearMutation.mutateAsync();
      cartQuery.refetch();
      toast.success("Cart cleared");
    } catch (error) {
      toast.error("Failed to clear cart");
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum + parseFloat(item.product?.price.toString() || "0") * item.quantity,
    0
  );
  const tax = subtotal * 0.1;
  const shipping = subtotal > 50 ? 0 : 5;
  const total = subtotal + tax + shipping;

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <div className="card-base text-center py-12">
          <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Sign in to view cart</h2>
          <p className="text-muted-foreground mb-6">
            You need to be signed in to manage your shopping cart
          </p>
          <a href={getLoginUrl()} className="btn-primary">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            {cartItems.length === 0 ? (
              <Card className="p-12 text-center">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-6">Your cart is empty</p>
                <Button onClick={() => navigate("/")} className="btn-primary">
                  Continue Shopping
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <Card key={item.id} className="p-6">
                    <div className="flex gap-6">
                      {item.product?.image && (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-24 w-24 rounded object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">
                          {item.product?.name}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {item.product?.description}
                        </p>
                        <p className="text-primary font-bold mt-2">
                          ${parseFloat(item.product?.price.toString() || "0").toFixed(2)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-4">
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity - 1)
                            }
                            className="px-2"
                            disabled={updateMutation.isPending}
                          >
                            −
                          </Button>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateQuantity(
                                item.id,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-16 text-center"
                          />
                          <Button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity + 1)
                            }
                            className="px-2"
                            disabled={updateMutation.isPending}
                          >
                            +
                          </Button>
                        </div>
                        <Button
                          onClick={() => handleRemove(item.id)}
                          disabled={removeMutation.isPending}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}

                {cartItems.length > 0 && (
                  <Button
                    onClick={handleClear}
                    className="w-full btn-secondary"
                    disabled={clearMutation.isPending}
                  >
                    Clear Cart
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Order Summary */}
          {cartItems.length > 0 && (
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-4 space-y-4">
                <h2 className="text-xl font-bold">Order Summary</h2>

                <div className="space-y-2 border-b border-border pb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (10%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    {shipping === 0 ? (
                      <span className="text-primary font-medium">Free</span>
                    ) : (
                      <span>${shipping.toFixed(2)}</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>

                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                    Free shipping on orders over $50
                  </p>
                )}

                <Button
                  onClick={() => navigate("/checkout")}
                  className="w-full btn-primary py-3"
                >
                  Proceed to Checkout
                </Button>

                <Button
                  onClick={() => navigate("/")}
                  className="w-full btn-secondary"
                >
                  Continue Shopping
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
