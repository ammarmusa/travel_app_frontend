"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, removeToken, setToken, getToken } from "@/lib/auth";
import type { TokenData } from "@/lib/auth";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (tokenData: TokenData) => void;
  logout: () => void;
  checkAuth: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setTokenState] = useState<string | null>(null);
  const router = useRouter();

  const checkAuth = () => {
    const authStatus = isAuthenticated();
    setAuthenticated(authStatus);
    setTokenState(getToken());
    return authStatus;
  };

  useEffect(() => {
    checkAuth();

    // Check token expiration periodically (every minute)
    const interval = setInterval(() => {
      const authStatus = isAuthenticated();
      if (!authStatus && authenticated) {
        // Token expired, log out user
        logout();
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [authenticated]);

  const login = (tokenData: TokenData) => {
    setToken(tokenData);
    setAuthenticated(true);
    setTokenState(tokenData.access_token);
    router.push("/home");
  };

  const logout = () => {
    removeToken();
    setAuthenticated(false);
    setTokenState(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: authenticated,
        token,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
