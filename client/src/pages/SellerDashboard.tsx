import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Package, ShoppingCart, TrendingUp, AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";

export default function SellerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders" | "inventory">("overview");

  const ordersQuery = trpc.order.getCustomerOrders.useQuery(
    { limit: 100, offset: 0 },
    {
      enabled: isAuthenticated && user?.role === "seller",
    }
  );

  const productsQuery = trpc.product.listByCategory.useQuery(
    { categoryId: 1, limit: 100, offset: 0 },
    {
      enabled: isAuthenticated && user?.role === "seller",
    }
  );

  const orders = ordersQuery.data || [];
  const products = productsQuery.data || [];

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-6">Please sign in to access seller dashboard.</p>
          <Button onClick={() => navigate("/")} className="btn-primary">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum: number, order: any) => sum + parseFloat(order.totalPrice.toString()), 0);
  const totalOrders = orders.length;
  const lowStockProducts = products.filter((p: any) => (p.stock || 0) < 10).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 style={{ fontSize: "2.25rem" }} className="font-bold mb-2">
            {user?.role === "seller" ? "Seller Dashboard" : "Dashboard"}
          </h1>
          <p className="text-muted-foreground">Welcome, {user?.name}</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 border-b border-border">
          {["overview", "products", "orders", "inventory"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-3 font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      {totalOrders}
                    </p>
                  </div>
                  <ShoppingCart className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      ${totalRevenue.toFixed(0)}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Products</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      {products.length}
                    </p>
                  </div>
                  <Package className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Low Stock</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      {lowStockProducts}
                    </p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-orange-500 opacity-20" />
                </div>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card className="p-6">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
                Recent Orders
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-2">Order #</th>
                      <th className="text-left py-2 px-2">Customer</th>
                      <th className="text-left py-2 px-2">Amount</th>
                      <th className="text-left py-2 px-2">Status</th>
                      <th className="text-left py-2 px-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order: any) => (
                      <tr key={order.id} className="border-b border-border hover:bg-muted">
                        <td className="py-3 px-2 font-medium">{order.orderNumber}</td>
                        <td className="py-3 px-2">{order.customer?.name || "N/A"}</td>
                        <td className="py-3 px-2">${parseFloat(order.totalPrice.toString()).toFixed(2)}</td>
                        <td className="py-3 px-2">
                          <span className="px-2 py-1 rounded text-xs font-medium bg-muted">
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold">
                Your Products
              </h2>
              <Button className="btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {products.map((product: any) => (
                <Card key={product.id} className="p-4">
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded mb-3"
                    />
                  )}
                  <h3 className="font-bold mb-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-primary font-bold">
                      ${parseFloat(product.price.toString()).toFixed(2)}
                    </span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">
                      Stock: {product.stock || 0}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button className="btn-secondary flex-1 text-sm">Edit</Button>
                    <Button className="btn-ghost text-sm">Delete</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <Card className="p-6">
            <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
              All Orders
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2">Order #</th>
                    <th className="text-left py-2 px-2">Customer</th>
                    <th className="text-left py-2 px-2">Items</th>
                    <th className="text-left py-2 px-2">Amount</th>
                    <th className="text-left py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any) => (
                    <tr key={order.id} className="border-b border-border hover:bg-muted">
                      <td className="py-3 px-2 font-medium">{order.orderNumber}</td>
                      <td className="py-3 px-2">{order.customer?.name || "N/A"}</td>
                      <td className="py-3 px-2">{order.itemCount || 0}</td>
                      <td className="py-3 px-2">${parseFloat(order.totalPrice.toString()).toFixed(2)}</td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-1 rounded text-xs font-medium bg-muted capitalize">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Inventory Tab */}
        {activeTab === "inventory" && (
          <Card className="p-6">
            <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
              Inventory Management
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2">Product</th>
                    <th className="text-left py-2 px-2">SKU</th>
                    <th className="text-left py-2 px-2">Stock</th>
                    <th className="text-left py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product: any) => {
                    const stock = product.stock || 0;
                    const status = stock === 0 ? "Out of Stock" : stock < 10 ? "Low Stock" : "In Stock";
                    const statusColor = stock === 0 ? "text-destructive" : stock < 10 ? "text-orange-500" : "text-primary";

                    return (
                      <tr key={product.id} className="border-b border-border hover:bg-muted">
                        <td className="py-3 px-2 font-medium">{product.name}</td>
                        <td className="py-3 px-2">{product.sku}</td>
                        <td className="py-3 px-2">{stock}</td>
                        <td className={`py-3 px-2 font-medium ${statusColor}`}>{status}</td>
                        <td className="py-3 px-2">
                          <Button className="btn-secondary text-xs">Update</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
