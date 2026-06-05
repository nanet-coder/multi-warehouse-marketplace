import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3, Users, Package, TrendingUp, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "warehouses" | "users" | "analytics">("overview");

  const warehousesQuery = trpc.warehouse.list.useQuery();
  const categoriesQuery = trpc.category.list.useQuery();

  const warehouses = warehousesQuery.data || [];
  const categories = categoriesQuery.data || [];

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-6">Access denied. Admin account required.</p>
          <Button onClick={() => navigate("/")} className="btn-primary">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 style={{ fontSize: "2.25rem" }} className="font-bold mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">System Overview & Management</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 border-b border-border">
          {["overview", "warehouses", "users", "analytics"].map((tab) => (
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
                    <p className="text-sm text-muted-foreground">Total Warehouses</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      {warehouses.length}
                    </p>
                  </div>
                  <Package className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Categories</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      {categories.length}
                    </p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">System Status</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold text-primary">
                      Healthy
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Alerts</p>
                    <p style={{ fontSize: "1.875rem" }} className="font-bold">
                      0
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-500 opacity-20" />
                </div>
              </Card>
            </div>

            {/* System Status */}
            <Card className="p-6">
              <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
                System Status
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-muted rounded">
                  <span>Database Connection</span>
                  <span className="text-primary font-medium">✓ Connected</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded">
                  <span>API Server</span>
                  <span className="text-primary font-medium">✓ Running</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded">
                  <span>Storage Service</span>
                  <span className="text-primary font-medium">✓ Active</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded">
                  <span>Notification Service</span>
                  <span className="text-primary font-medium">✓ Ready</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Warehouses Tab */}
        {activeTab === "warehouses" && (
          <div className="space-y-6">
            <h2 style={{ fontSize: "1.25rem" }} className="font-bold">
              Warehouse Management
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              {warehouses.map((warehouse: any) => (
                <Card key={warehouse.id} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{warehouse.name}</h3>
                      <p className="text-sm text-muted-foreground">{warehouse.address}</p>
                    </div>
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                      Active
                    </span>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location</span>
                      <span>
                        {warehouse.latitude?.toFixed(4)}, {warehouse.longitude?.toFixed(4)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Capacity</span>
                      <span>{warehouse.capacity || "N/A"} units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Manager</span>
                      <span>{warehouse.manager || "Unassigned"}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button className="btn-secondary flex-1 text-sm">Edit</Button>
                    <Button className="btn-ghost text-sm">View Stock</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <Card className="p-6">
            <h2 style={{ fontSize: "1.25rem" }} className="font-bold mb-4">
              User Management
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2">Name</th>
                    <th className="text-left py-2 px-2">Email</th>
                    <th className="text-left py-2 px-2">Role</th>
                    <th className="text-left py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Joined</th>
                    <th className="text-left py-2 px-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border hover:bg-muted">
                    <td className="py-3 px-2 font-medium">System Admin</td>
                    <td className="py-3 px-2">admin@marketplace.local</td>
                    <td className="py-3 px-2">
                      <span className="px-2 py-1 rounded text-xs font-medium bg-primary text-primary-foreground">
                        Admin
                      </span>
                    </td>
                    <td className="py-3 px-2">Active</td>
                    <td className="py-3 px-2">2026-01-01</td>
                    <td className="py-3 px-2">
                      <Button className="btn-secondary text-xs">Edit</Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="p-6">
                <h3 className="font-bold mb-4">Orders by Status</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Pending</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-orange-500 rounded" style={{ width: "40px" }}></div>
                      <span className="font-medium">24</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Processing</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-blue-500 rounded" style={{ width: "60px" }}></div>
                      <span className="font-medium">38</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Shipped</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-purple-500 rounded" style={{ width: "80px" }}></div>
                      <span className="font-medium">52</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Delivered</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 bg-primary rounded" style={{ width: "120px" }}></div>
                      <span className="font-medium">89</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold mb-4">Warehouse Stock Levels</h3>
                <div className="space-y-3">
                  {warehouses.slice(0, 4).map((warehouse: any) => (
                    <div key={warehouse.id} className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">{warehouse.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 bg-primary rounded w-20"></div>
                        <span className="text-sm font-medium">85%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="font-bold mb-4">Revenue Trend</h3>
              <div className="h-40 flex items-end justify-around gap-2">
                {[45, 52, 48, 61, 55, 67, 72, 58].map((height, i) => (
                  <div
                    key={i}
                    className="bg-primary rounded-t"
                    style={{ height: `${height}%`, width: "30px" }}
                  ></div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground text-center mt-4">
                Last 8 days revenue trend
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
