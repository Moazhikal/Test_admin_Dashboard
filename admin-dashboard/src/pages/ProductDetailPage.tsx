import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  FileText,
  Settings,
  ArrowLeft,
  Star,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: false },
  { label: "Products", icon: Package, active: true },
  { label: "Orders", icon: ShoppingCart, active: false },
  { label: "Customers", icon: Users, active: false },
  { label: "Analytics", icon: BarChart3, active: false },
  { label: "Reports", icon: FileText, active: false },
  { label: "Settings", icon: Settings, active: false },
];

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");

  const cachedProducts =
    queryClient.getQueryData<Product[]>(["products"]) ?? [];
  const cachedProduct = cachedProducts.find(
    (item) => String(item.id) === String(id)
  );

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useQuery<Product>({
    queryKey: ["product", id],
    initialData: cachedProduct,
    queryFn: async () => {
      try {
        const res = await axios.get<Product>(
          `https://dummyjson.com/products/${id}`
        );
        return res.data;
      } catch (err) {
        if (cachedProduct) return cachedProduct;
        throw err;
      }
    },
  });

  const gallery = Array.from(
    new Set([
      ...(product?.images ?? []),
      ...(product?.thumbnail ? [product.thumbnail] : []),
    ])
  );

  const displayImage = gallery.includes(selectedImage)
    ? selectedImage
    : gallery[0] || product?.thumbnail;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderStars = (rating = 0) => {
    const filled = Math.round(rating);
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((num) => (
          <Star
            key={num}
            className={`w-3.5 h-3.5 ${
              num <= filled
                ? "fill-amber-400 text-amber-400"
                : "text-slate-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const isLowStock = (product?.stock ?? 0) < 20;
  const reviews = product?.reviews ?? [];

  return (
    <div className="min-h-screen flex bg-[#f6f7fb] text-slate-800">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 shrink-0 bg-[#070812] text-slate-300 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-linear-to-br from-[#4f46e5] to-[#9333ea] flex items-center justify-center text-white font-bold">
                A
              </div>
              <div>
                <p className="text-sm font-semibold text-white leading-tight">
                  Admin
                </p>
                <p className="text-[11px] text-slate-400">Dashboard</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    if (item.label === "Products") navigate("/products");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    item.active
                      ? "bg-linear-to-r from-[#4f46e5] to-[#9333ea] text-white shadow-sm"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-base font-semibold text-slate-800">
              Admin Dashboard
            </h2>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 text-left hover:bg-slate-50 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
                JA
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-800">
                  John Admin
                </p>
                <p className="text-[11px] text-slate-400">
                  admin@company.com
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-5">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Products</span>
            </Link>
          </div>

          {isLoading && !product ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-slate-500">
              Loading product details...
            </div>
          ) : isError && !product ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-red-600">
              {(error as Error)?.message || "Failed to load product details."}
            </div>
          ) : (
            product && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
                <div className="lg:col-span-2 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
                    <div className="h-72 sm:h-80 w-full flex items-center justify-center rounded-xl bg-slate-50/70 p-4">
                      <img
                        src={displayImage}
                        alt={product.title}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    {gallery.length > 0 && (
                      <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                        {gallery.map((imgUrl, index) => {
                          const activeImg =
                            (selectedImage || gallery[0]) === imgUrl;
                          return (
                            <button
                              key={`${imgUrl}-${index}`}
                              type="button"
                              onClick={() => setSelectedImage(imgUrl)}
                              className={`w-12 h-12 rounded-lg border p-1 bg-white transition cursor-pointer ${
                                activeImg
                                  ? "border-indigo-600 ring-2 ring-indigo-500/20"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <img
                                src={imgUrl}
                                alt={`${product.title} ${index + 1}`}
                                className="w-full h-full object-contain"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h1 className="text-xl font-bold text-slate-900">
                          {product.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                          {product.brand && <span>{product.brand}</span>}
                          {product.brand && <span>•</span>}
                          <span className="capitalize">{product.category}</span>
                          {product.sku && (
                            <>
                              <span>•</span>
                              <span>SKU: {product.sku}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                          isLowStock
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-indigo-600 text-white"
                        }`}
                      >
                        {isLowStock ? "Low Stock" : "In Stock"}
                      </span>
                    </div>

                    <div className="text-2xl font-bold text-slate-900">
                      ${Number(product.price).toFixed(2)}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      {renderStars(product.rating)}
                      <span className="font-medium text-slate-700">
                        {Number(product.rating || 0).toFixed(2)}
                      </span>
                      <span className="text-slate-400">
                        ({reviews.length} reviews)
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-500">
                        {product.stock ?? 0} in stock
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <h3 className="text-xs font-semibold text-slate-800 mb-1.5">
                        Description
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <h3 className="text-sm font-bold text-slate-900">
                        Customer Reviews
                      </h3>
                      <span className="text-xs text-slate-400">
                        {reviews.length}
                      </span>
                    </div>

                    {reviews.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No customer reviews available for this product.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {reviews.map((rev, idx) => {
                          const initials = (rev.reviewerName || "U")
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase();

                          return (
                            <div
                              key={idx}
                              className="py-3.5 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                                  {initials}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-slate-800">
                                    {rev.reviewerName}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {renderStars(rev.rating)}
                                    {rev.date && (
                                      <span className="text-[11px] text-slate-400">
                                        {new Date(rev.date).toLocaleDateString(
                                          "en-US",
                                          {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          }
                                        )}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500 mt-1.5">
                                    {rev.comment}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      Product Information
                    </h3>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Weight</span>
                        <span className="font-semibold text-slate-700">
                          {product.weight ? `${product.weight}g` : "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Stock</span>
                        <span className="font-semibold text-slate-700">
                          {product.stock ?? 0} units
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Category</span>
                        <span className="font-semibold text-slate-700 capitalize">
                          {product.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3.5">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-slate-700" />
                      <h3 className="text-sm font-bold text-slate-900">
                        Policies
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-700">Warranty</p>
                        <p className="text-slate-400 mt-0.5">
                          {product.warrantyInformation || "1 month warranty"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700">Shipping</p>
                        <p className="text-slate-400 mt-0.5">
                          {product.shippingInformation || "Ships in 1 month"}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700">Returns</p>
                        <p className="text-slate-400 mt-0.5">
                          {product.returnPolicy || "30 days return policy"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </main>
      </div>
    </div>
  );
}