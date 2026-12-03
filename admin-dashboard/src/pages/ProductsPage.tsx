import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  FileText,
  Settings,
  Search,
  SlidersHorizontal,
  Plus,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Trash2,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Star,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ProductModal from "../components/ProductModal";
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

export default function ProductsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const { data, isLoading, isError, error } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await axios.get<{ products: Product[] }>(
        "https://dummyjson.com/products?limit=100"
      );
      return res.data.products || [];
    },
  });

  const deleteMutation = useMutation<number, unknown, number>({
    mutationFn: async (productId: number) => {
      await axios.delete(`https://dummyjson.com/products/${productId}`);
      return productId;
    },
    onSuccess: (deletedId: number) => {
      queryClient.setQueryData<Product[]>(["products"], (old = []) =>
        old.filter((item) => item.id !== deletedId)
      );
      setProductToDelete(null);
    },
  });

  const products = useMemo(() => data ?? [], [data]);

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.brand?.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderStars = (rating = 0) => {
    const filled = Math.round(rating);
    return (
      <div className="flex items-center gap-1">
        <div className="flex items-center">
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
        <span className="text-xs text-slate-500 ml-0.5">
          {Number(rating).toFixed(1)}
        </span>
      </div>
    );
  };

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
                  onClick={() => setSidebarOpen(false)}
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

        <main className="p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Products</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your product inventory ({filteredProducts.length} products)
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === "table"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  aria-label="Table view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-linear-to-r from-[#4f46e5] to-[#9333ea] hover:opacity-95 shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products by title or brand..."
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:border-indigo-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              {showFilters && (
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "all" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            {isLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading products...
              </div>
            ) : isError ? (
              <div className="p-10 text-center text-sm text-red-600">
                {(error as Error)?.message || "Failed to load products."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4">Image</th>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Brand</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Rating</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {paginatedProducts.map((product) => {
                      const isLowStock = (product.stock ?? 0) < 20;
                      return (
                        <tr
                          key={product.id}
                          className="hover:bg-slate-50/70 transition"
                        >
                          <td className="py-3 px-4">
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className="w-10 h-10 rounded-lg object-cover bg-slate-100"
                            />
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <p className="font-semibold text-slate-800 truncate">
                              {product.title}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {product.description}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {product.brand || "—"}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                              {product.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold text-indigo-600">
                            ${Number(product.price).toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            {renderStars(product.rating)}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">
                            {product.stock}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                isLowStock
                                  ? "bg-amber-50 text-amber-600 border border-amber-200"
                                  : "bg-indigo-600 text-white"
                              }`}
                            >
                              {isLowStock ? "Low Stock" : "In Stock"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2 text-slate-500">
                              <button
                                type="button"
                                onClick={() => navigate(`/products/${product.id}`)}
                                className="p-1.5 hover:text-indigo-600 rounded cursor-pointer"
                                title="View"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setIsModalOpen(true);
                                }}
                                className="p-1.5 hover:text-amber-600 rounded cursor-pointer"
                                title="Edit"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setProductToDelete(product)}
                                className="p-1.5 hover:text-red-600 rounded cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredProducts.length === 0 ? 0 : startIndex + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(startIndex + rowsPerPage, filteredProducts.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {filteredProducts.length}
                </span>{" "}
                results
              </div>

              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 bg-white"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  disabled={safePage === 1}
                  className="px-2 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5 inline" /> First
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="p-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-semibold">
                  {safePage}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage === totalPages}
                  className="p-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={safePage === totalPages}
                  className="px-2 py-1 rounded border border-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Last <ChevronsRight className="w-3.5 h-3.5 inline" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        productToEdit={editingProduct}
        categories={categories}
      />

      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-100 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Delete Product
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {productToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(productToDelete.id)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}