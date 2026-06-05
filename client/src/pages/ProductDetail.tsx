import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ShoppingCart, MapPin, Package, Truck } from "lucide-react";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [, navigate] = useLocation();

  const productId = parseInt(id || "0");
  const productQuery = trpc.product.getById.useQuery(productId);
  const warehouseStockQuery = trpc.warehouse.getStockInfo.useQuery(productId);
  const addToCartMutation = trpc.cart.add.useMutation();

  const product = productQuery.data;
  const warehouseStock = warehouseStockQuery.data || [];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add items to cart");
      return;
    }

    if (quantity < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    try {
      await addToCartMutation.mutateAsync({
        productId,
        quantity,
      });
      toast.success("Added to cart!");
      setQuantity(1);
    } catch (error) {
      toast.error("Failed to add to cart");
    }
  };

  if (productQuery.isLoading) {
    return (
      <div className="container py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-96 bg-muted rounded-lg"></div>
          <div className="h-8 bg-muted rounded w-1/2"></div>
          <div className="h-6 bg-muted rounded w-1/4"></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-12">
        <div className="card-base text-center">
          <p className="text-muted-foreground">Product not found</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const totalStock = warehouseStock.reduce((sum, w) => sum + w.availableStock, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        <Button onClick={() => navigate("/")} className="mb-6">
          ← Back
        </Button>

        <div className="grid gap-12 md:grid-cols-2">
          {/* Product Image */}
          <div>
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="w-full rounded-lg object-cover"
              />
            )}
            {!product.image && (
              <div className="bg-muted rounded-lg h-96 flex items-center justify-center">
                <Package className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <p className="text-muted-foreground">{product.description}</p>
            </div>

            {/* Pricing */}
            <div className="card-base space-y-2">
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-bold text-primary">
                  ${parseFloat(product.price.toString()).toFixed(2)}
                </span>
                {product.discountPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${parseFloat(product.discountPrice.toString()).toFixed(2)}
                  </span>
                )}
              </div>
              {product.rating && parseFloat(product.rating.toString()) > 0 && (
                <p className="text-sm text-muted-foreground">
                  ⭐ {parseFloat(product.rating.toString()).toFixed(1)} ({product.reviewCount} reviews)
                </p>
              )}
            </div>

            {/* Stock Status */}
            <div className="card-base">
              <div className="flex items-center gap-2 mb-4">
                <Package className="h-5 w-5 text-primary" />
                <h3 className="font-bold">Stock Availability</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Total available: <span className="font-bold text-foreground">{totalStock} units</span>
              </p>
              <div className="space-y-2">
                {warehouseStock.map((warehouse) => (
                  <div key={warehouse.warehouseId} className="flex items-center justify-between text-sm p-2 bg-muted rounded">
                    <div>
                      <p className="font-medium">{warehouse.warehouseName}</p>
                      <p className="text-xs text-muted-foreground">{warehouse.address}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{warehouse.availableStock} units</p>
                      {warehouse.availableStock < 5 && warehouse.availableStock > 0 && (
                        <p className="text-xs text-orange-500">Low stock</p>
                      )}
                      {warehouse.availableStock === 0 && (
                        <p className="text-xs text-destructive">Out of stock</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add to Cart */}
            {totalStock > 0 ? (
              <div className="card-base space-y-4">
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium">Quantity:</label>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3"
                    >
                      −
                    </Button>
                    <Input
                      type="number"
                      min="1"
                      max={totalStock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center"
                    />
                    <Button
                      onClick={() => setQuantity(Math.min(totalStock, quantity + 1))}
                      className="px-3"
                    >
                      +
                    </Button>
                  </div>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={addToCartMutation.isPending}
                  className="w-full btn-primary py-3"
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </Button>
              </div>
            ) : (
              <div className="card-base text-center py-6">
                <p className="text-destructive font-medium">Out of Stock</p>
                <p className="text-sm text-muted-foreground mt-2">
                  This product is currently unavailable at all warehouses
                </p>
              </div>
            )}

            {/* Delivery Info */}
            <div className="card-base space-y-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                <h3 className="font-bold">Delivery Information</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Standard delivery: 3 days from nearest warehouse
              </p>
              <p className="text-sm text-muted-foreground">
                Free shipping on orders over $50
              </p>
            </div>

            {/* Product Details */}
            <div className="card-base space-y-3">
              <h3 className="font-bold">Product Details</h3>
              <div className="space-y-2 text-sm">
                {product.sku && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SKU:</span>
                    <span>{product.sku}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="capitalize">{product.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
