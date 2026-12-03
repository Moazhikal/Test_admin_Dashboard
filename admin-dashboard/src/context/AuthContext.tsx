import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { z } from "zod";

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthResult {
  success: boolean;
  error?: string;
}

interface AuthContextValue {
  token: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "auth_token";

const loginResponseSchema = z.object({
  token: z.string().min(1),
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY)
  );

  const login = async ({
    email,
    password,
  }: LoginCredentials): Promise<AuthResult> => {
    try {
      const response = await axios.post("https://reqres.in/api/login", {
        email: email.trim(),
        password,
      });

      const parsed = loginResponseSchema.safeParse(response.data);
      if (!parsed.success) {
        return {
          success: false,
          error: "Invalid token response received from server.",
        };
      }

      localStorage.setItem(TOKEN_KEY, parsed.data.token);
      setToken(parsed.data.token);
      return { success: true };
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return {
          success: false,
          error:
            (err.response?.data as { error?: string } | undefined)?.error ||
            "Invalid email or password. Please try again.",
        };
      }
      return {
        success: false,
        error: "Unexpected error occurred. Please try again.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, isAuthenticated: Boolean(token), login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}