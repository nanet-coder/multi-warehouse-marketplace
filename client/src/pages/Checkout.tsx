import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<"address" | "payment" | "confirm">("address");

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    street: "",
    city: "Phnom Penh",
    postalCode: "",
  });

  const cartQuery = trpc.cart.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const createOrderMutation = trpc.order.create.useMutation();
  const utils = trpc.useUtils();

  const cartItems = cartQuery.data || [];
  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum + parseFloat(item.product?.price.toString() || "0") * item.quantity,
    0
  );
  const tax = subtotal * 0.1;
  const shipping = subtotal > 50 ? 0 : 5;
  const total = subtotal + tax + shipping;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateOrder = async () => {
    if (!formData.fullName || !formData.phone || !formData.street) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const order = await createOrderMutation.mutateAsync({
        shippingAddress: `${formData.street}, ${formData.postalCode}`,
        shippingCity: formData.city,
        shippingPhone: formData.phone,
        customerLat: 11.5564,
        customerLon: 104.9282,
      });

      toast.success("Order placed successfully!");
      navigate(`/order/${order.orderNumber}`);
      await utils.cart.list.invalidate();
    } catch (error) {
      toast.error("Failed to create order");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-6">
            Please sign in to complete checkout
          </p>
          <Button onClick={() => navigate("/")} className="btn-primary">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-6">Your cart is empty</p>
          <Button onClick={() => navigate("/")} className="btn-primary">
            Continue Shopping
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        <h1 style={{ fontSize: "2.25rem" }} className="font-bold mb-8">
          Checkout
        </h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            {/* Step Indicator */}
            <div className="flex gap-4 mb-8">
              {["address", "payment", "confirm"].map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      step === s
                        ? "bg-primary text-primary-foreground"
                        : i < ["address", "payment", "confirm"].indexOf(step)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <span className="text-sm font-medium capitalize">{s}</span>
                  {i < 2 && <div className="h-0.5 w-8 bg-muted"></div>}
                </div>
              ))}
            </div>

            {/* Address Step */}
            {step === "address" && (
              <Card className="p-6 space-y-4">
                <h2 style={{ fontSize: "1.25rem" }} className="font-bold">
                  Shipping Address
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Full Name *
                    </label>
                    <Input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Email
                      </label>
                      <Input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Phone *
                      </label>
                      <Input
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+855 9 XXXX XXXX"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Street Address *
                    </label>
                    <Input
                      name="street"
                      value={formData.street}
                      onChange={handleInputChange}
                      placeholder="Street address"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        City
                      </label>
                      <Input
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        disabled
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Postal Code
                      </label>
                      <Input
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleInputChange}
                        placeholder="Postal code"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={() => navigate("/cart")}
                    className="btn-secondary"
                  >
                    Back to Cart
                  </Button>
                  <Button
                    onClick={() => setStep("payment")}
                    className="btn-primary flex-1"
                  >
                    Continue to Payment
                  </Button>
                </div>
              </Card>
            )}

            {/* Payment Step */}
            {step === "payment" && (
              <Card className="p-6 space-y-4">
                <h2 style={{ fontSize: "1.25rem" }} className="font-bold">
                  Payment Method
                </h2>

                <div className="space-y-3">
                  <label className="flex items-center p-4 border border-border rounded-lg cursor-pointer hover:bg-muted">
                    <input
                      type="radio"
                      name="payment"
                      defaultChecked
                      className="mr-3"
                    />
                    <div>
                      <p className="font-medium">Cash on Delivery</p>
                      <p className="text-sm text-muted-foreground">
                        Pay when your order arrives
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border border-border rounded-lg cursor-pointer hover:bg-muted opacity-50">
                    <input
                      type="radio"
                      name="payment"
                      disabled
                      className="mr-3"
                    />
                    <div>
                      <p className="font-medium">Credit Card</p>
                      <p className="text-sm text-muted-foreground">
                        Coming soon
                      </p>
                    </div>
                  </label>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={() => setStep("address")}
                    className="btn-secondary"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep("confirm")}
                    className="btn-primary flex-1"
                  >
                    Review Order
                  </Button>
                </div>
              </Card>
            )}

            {/* Confirm Step */}
            {step === "confirm" && (
              <Card className="p-6 space-y-6">
                <h2 style={{ fontSize: "1.25rem" }} className="font-bold">
                  Order Summary
                </h2>

                <div className="space-y-3 border-b border-border pb-4">
                  <h3 className="font-medium">Shipping Address</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.fullName}
                    <br />
                    {formData.street}
                    <br />
                    {formData.city}, {formData.postalCode}
                    <br />
                    {formData.phone}
                  </p>
                </div>

                <div className="space-y-3 border-b border-border pb-4">
                  <h3 className="font-medium">Items</h3>
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-sm"
                    >
                      <span>
                        {item.product?.name} × {item.quantity}
                      </span>
                      <span>
                        $
                        {(
                          parseFloat(item.product?.price.toString() || "0") *
                          item.quantity
                        ).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-primary">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t border-border pt-2">
                    <span>Total</span>
                    <span className="text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    onClick={() => setStep("payment")}
                    className="btn-secondary"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleCreateOrder}
                    disabled={createOrderMutation.isPending}
                    className="btn-primary flex-1 py-3"
                  >
                    {createOrderMutation.isPending
                      ? "Placing Order..."
                      : "Place Order"}
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-4 space-y-4">
              <h3 className="font-bold">Order Summary</h3>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.product?.name} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      $
                      {(
                        parseFloat(item.product?.price.toString() || "0") *
                        item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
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
                  <span>
                    {shipping === 0 ? (
                      <span className="text-primary">Free</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
