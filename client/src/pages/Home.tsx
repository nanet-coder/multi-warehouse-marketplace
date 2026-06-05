import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ShoppingCart, MapPin, Zap, Shield, Package } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const categoriesQuery = trpc.category.list.useQuery();
  const warehousesQuery = trpc.warehouse.list.useQuery();
  const productsQuery = trpc.product.search.useQuery(
    { query: searchQuery, limit: 12 },
    { enabled: searchQuery.length > 0 }
  );

  const categories = categoriesQuery.data || [];
  const warehouses = warehousesQuery.data || [];
  const products = productsQuery.data || [];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <ShoppingCart className="h-8 w-8 text-orange-600" />
              <span className="text-2xl font-bold text-gray-900">MarketHub</span>
            </Link>

            <div className="hidden flex-1 items-center gap-4 md:flex md:px-8">
              <div className="relative w-full max-w-md">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link href="/cart" className="text-sm text-gray-600 hover:text-orange-600">
                    Cart
                  </Link>
                  <Link href="/orders" className="text-sm text-gray-600 hover:text-orange-600">
                    Orders
                  </Link>
                  <Link href="/profile" className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
                    {user?.name || "Profile"}
                  </Link>
                </>
              ) : (
                <a href={getLoginUrl()} className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
                  Sign In
                </a>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-50 to-orange-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div className="space-y-6">
              <h1 className="text-5xl font-bold leading-tight text-gray-900">
                Shop Smart, Deliver Fast
              </h1>
              <p className="text-lg text-gray-600">
                Discover premium products from trusted sellers across Phnom Penh. 
                Fast delivery from our 4 strategically located warehouses.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/products" className="rounded-lg bg-orange-600 px-6 py-3 font-medium text-white hover:bg-orange-700">
                  Browse Products
                </Link>
                {!isAuthenticated && (
                  <a href={getLoginUrl()} className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-900 hover:bg-gray-50">
                    Create Account
                  </a>
                )}
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <Zap className="mb-3 h-8 w-8 text-orange-600" />
                <h3 className="font-bold text-gray-900">Lightning Fast</h3>
                <p className="mt-2 text-sm text-gray-600">
                  3-day delivery from our nearest warehouse
                </p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <MapPin className="mb-3 h-8 w-8 text-orange-600" />
                <h3 className="font-bold text-gray-900">4 Warehouses</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Strategically located across Phnom Penh
                </p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <Shield className="mb-3 h-8 w-8 text-orange-600" />
                <h3 className="font-bold text-gray-900">Trusted Sellers</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Verified merchants with ratings
                </p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <Package className="mb-3 h-8 w-8 text-orange-600" />
                <h3 className="font-bold text-gray-900">Easy Returns</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Hassle-free 30-day returns
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Warehouse Locations */}
      <section className="border-t border-gray-200 bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-12 text-3xl font-bold text-gray-900">Our Warehouses</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {warehouses.map((warehouse) => (
              <div key={warehouse.id} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="font-bold text-gray-900">{warehouse.name}</h3>
                <p className="mt-2 text-sm text-gray-600">
                  {warehouse.address}
                </p>
                <p className="mt-4 text-xs text-gray-500">
                  {warehouse.phone}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold text-gray-900">Shop by Category</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((category) => (
              <Link key={category.id} href={`/category/${category.id}`} className="group rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
                {category.image && (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="mb-4 h-32 w-full rounded object-cover"
                  />
                )}
                <h3 className="font-bold text-gray-900 group-hover:text-orange-600">
                  {category.name}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {searchQuery && (
        <section className="border-t border-gray-200 bg-gray-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-3xl font-bold text-gray-900">Search Results</h2>
            {products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <Link key={product.id} href={`/product/${product.id}`} className="group rounded-lg border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-48 w-full rounded-t object-cover"
                      />
                    )}
                    <div className="space-y-4 p-4">
                      <div>
                        <h3 className="line-clamp-2 font-bold text-gray-900 group-hover:text-orange-600">
                          {product.name}
                        </h3>
                        <p className="mt-2 text-lg font-bold text-orange-600">
                          ${parseFloat(product.price.toString()).toFixed(2)}
                        </p>
                        {product.rating && parseFloat(product.rating.toString()) > 0 && (
                          <p className="mt-1 text-sm text-gray-600">
                            ⭐ {parseFloat(product.rating.toString()).toFixed(1)} ({product.reviewCount} reviews)
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 bg-white py-12 text-center">
                <p className="text-gray-600">No products found</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="border-t border-gray-200 bg-gradient-to-r from-orange-600 to-orange-700 py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-4 text-3xl font-bold text-white">Ready to Shop?</h2>
          <p className="mb-8 text-lg text-orange-100">
            Join thousands of satisfied customers in Phnom Penh
          </p>
          {!isAuthenticated && (
            <a href={getLoginUrl()} className="inline-block rounded-lg bg-white px-6 py-3 font-medium text-orange-600 hover:bg-orange-50">
              Get Started Now
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-gray-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <h3 className="font-bold">About</h3>
              <p className="mt-4 text-sm text-gray-400">
                MarketHub is your trusted e-commerce platform in Phnom Penh with fast delivery.
              </p>
            </div>
            <div>
              <h3 className="font-bold">Support</h3>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-600">Help Center</a></li>
                <li><a href="#" className="hover:text-orange-600">Contact Us</a></li>
                <li><a href="#" className="hover:text-orange-600">Shipping Info</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold">Sellers</h3>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-600">Become a Seller</a></li>
                <li><a href="#" className="hover:text-orange-600">Seller Dashboard</a></li>
                <li><a href="#" className="hover:text-orange-600">Policies</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold">Legal</h3>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-orange-600">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-orange-600">Terms of Service</a></li>
                <li><a href="#" className="hover:text-orange-600">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2026 MarketHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
