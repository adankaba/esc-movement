"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AuthUser {
  name: string;
  email: string;
  referralCode: string;
  points: number;
  groupSize: number;
}

interface AuthContextType {
  user: AuthUser | null;
  isSignedIn: boolean;
  login: (name: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isSignedIn: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("esc_user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const login = (name: string, email: string) => {
    const newUser: AuthUser = {
      name,
      email,
      referralCode: `ESC-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      points: 12450,
      groupSize: 4,
    };
    setUser(newUser);
    localStorage.setItem("esc_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("esc_user");
  };

  return (
    <AuthContext.Provider value={{ user, isSignedIn: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
