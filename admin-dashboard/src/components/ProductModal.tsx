import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { z } from "zod";
import { X } from "lucide-react";
import type { Product } from "../types/product";

const productFormSchema = z.object({
  title: z.string().trim().min(1, "Product title is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  availabilityStatus: z.enum(["In Stock", "Low Stock"]),
  price: z.coerce
    .number({ error: "Price must be a number" })
    .positive("Price must be greater than 0"),
  stock: z.coerce
    .number({ error: "Stock must be a number" })
    .min(0, "Stock cannot be negative"),
  rating: z.coerce
    .number({ error: "Rating must be a number" })
    .min(0, "Rating must be at least 0")
    .max(5, "Rating must be at most 5"),
  thumbnail: z
    .string()
    .trim()
    .min(1, "Product image URL is required")
    .url("Please enter a valid image URL"),
});

type ProductFormValues = z.infer<typeof productFormSchema>;
type ProductFormInput = z.input<typeof productFormSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit: Product | null;
  categories: string[];
}

const defaultCategories = [
  "beauty",
  "fragrances",
  "furniture",
  "groceries",
  "smartphones",
  "laptops",
  "home-decoration",
];

export default function ProductModal({
  isOpen,
  onClose,
  productToEdit,
  categories,
}: ProductModalProps) {
  const queryClient = useQueryClient();
  const isEditMode = Boolean(productToEdit);
  const [submitError, setSubmitError] = useState("");

  const availableCategories = Array.from(
    new Set([
      ...defaultCategories,
      ...categories.filter((c) => c && c !== "all"),
    ]),
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      title: "",
      brand: "",
      description: "",
      category: "beauty",
      availabilityStatus: "In Stock",
      price: 0,
      stock: 10,
      rating: 4.5,
      thumbnail: "",
    },
  });

  useEffect(() => {
    if (productToEdit) {
      reset({
        title: productToEdit.title || "",
        brand: productToEdit.brand || "",
        description: productToEdit.description || "",
        category: productToEdit.category || "beauty",
        availabilityStatus:
          (productToEdit.stock ?? 0) < 20 ? "Low Stock" : "In Stock",
        price: productToEdit.price ?? 0,
        stock: productToEdit.stock ?? 0,
        rating: productToEdit.rating ?? 0,
        thumbnail: productToEdit.thumbnail || "",
      });
    } else {
      reset({
        title: "",
        brand: "",
        description: "",
        category: "beauty",
        availabilityStatus: "In Stock",
        price: 0,
        stock: 10,
        rating: 4.5,
        thumbnail: "",
      });
    }
  }, [productToEdit, isOpen, reset]);

  const mutation = useMutation<
    { mode: "add" | "edit"; product: Product },
    unknown,
    ProductFormValues
  >({
    mutationFn: async (formData) => {
      const normalizedStock =
        formData.availabilityStatus === "Low Stock" && formData.stock >= 20
          ? 10
          : formData.availabilityStatus === "In Stock" && formData.stock < 20
            ? 25
            : formData.stock;

      const payload = {
        title: formData.title,
        brand: formData.brand,
        description: formData.description,
        category: formData.category,
        price: formData.price,
        stock: normalizedStock,
        rating: formData.rating,
        thumbnail: formData.thumbnail,
      };

      if (isEditMode && productToEdit) {
        const res = await axios.put<Partial<Product>>(
          `https://dummyjson.com/products/${productToEdit.id}`,
          payload,
        );
        return {
          mode: "edit",
          product: { ...productToEdit, ...payload, ...res.data },
        };
      }

      const res = await axios.post<Partial<Product>>(
        "https://dummyjson.com/products/add",
        payload,
      );
      return {
        mode: "add",
        product: {
          ...payload,
          ...res.data,
          id: res.data?.id ?? Date.now(),
        },
      };
    },
    onSuccess: ({ mode, product }) => {
      queryClient.setQueryData<Product[]>(["products"], (old = []) => {
        if (mode === "edit") {
          return old.map((item) => (item.id === product.id ? product : item));
        }
        return [product, ...old];
      });
      onClose();
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        setSubmitError(
          (err.response?.data as { message?: string } | undefined)?.message ||
            "Failed to save product. Please try again.",
        );
      } else {
        setSubmitError("Unexpected error occurred while saving product.");
      }
    },
  });

  if (!isOpen) return null;

  const onSubmit = (values: ProductFormValues) => {
    setSubmitError("");
    mutation.mutate(values);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 my-8">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditMode ? "Edit Product" : "Add Product"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditMode
                ? "Update the product information below."
                : "Fill in the details to add a new product to inventory."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          {submitError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-600">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register("title")}
                placeholder="e.g. Essence Mascara Lash Princess"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Brand <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register("brand")}
                placeholder="e.g. Essence"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
              />
              {errors.brand && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.brand.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              {...register("description")}
              placeholder="Write product description..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none resize-none"
            />
            {errors.description && (
              <p className="mt-1 text-[11px] text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                {...register("category")}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-indigo-500 outline-none"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Availability Status
              </label>
              <select
                {...register("availabilityStatus")}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white focus:border-indigo-500 outline-none"
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                {...register("price")}
                placeholder="9.99"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
              />
              {errors.price && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Stock Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                {...register("stock")}
                placeholder="5"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
              />
              {errors.stock && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.stock.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rating (0-5)
              </label>
              <input
                type="number"
                step="0.01"
                {...register("rating")}
                placeholder="4.94"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
              />
              {errors.rating && (
                <p className="mt-1 text-[11px] text-red-500">
                  {errors.rating.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Product Image URL
            </label>
            <input
              type="url"
              {...register("thumbnail")}
              placeholder="https://cdn.dummyjson.com/..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none"
            />
            {errors.thumbnail && (
              <p className="mt-1 text-[11px] text-red-500">
                {errors.thumbnail.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-linear-to-r from-[#4f46e5] to-[#9333ea] hover:opacity-95 disabled:opacity-60 shadow-sm transition cursor-pointer"
            >
              {mutation.isPending
                ? "Saving..."
                : isEditMode
                  ? "Save Changes"
                  : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
