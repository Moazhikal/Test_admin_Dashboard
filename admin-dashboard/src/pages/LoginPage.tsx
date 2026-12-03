import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, LayoutGrid } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "admin@company.com",
      password: "",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/products" replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError("");
    const result = await login(values);
    if (result.success) {
      navigate("/products", { replace: true });
    } else {
      setAuthError(result.error || "Login failed.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
      <div className="w-full max-w-105 bg-white rounded-2xl shadow-[0_10px_30px_rgba(15,23,42,0.08)] px-8 py-9">
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-[#4f46e5] via-[#7c3aed] to-[#a855f7] flex items-center justify-center shadow-md shadow-indigo-500/20 text-white">
            <LayoutGrid className="w-7 h-7" />
          </div>
        </div>

        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to access your admin dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {authError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-600">
              {authError}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="admin@company.com"
              {...register("email")}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition ${
                errors.email
                  ? "border-red-400 focus:border-red-500"
                  : "border-slate-200 focus:border-indigo-500"
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                {...register("password")}
                className={`w-full rounded-lg border pl-3.5 pr-10 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition ${
                  errors.password
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-indigo-500"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password.message}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-400">
              Demo credentials: admin@company.com / admin123
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 rounded-lg py-2.5 px-4 text-sm font-semibold text-white bg-linear-to-r from-[#4f46e5] via-[#7c3aed] to-[#9333ea] hover:opacity-95 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer shadow-sm shadow-indigo-500/25"
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}