"use client";

import { createContext, useContext } from "react";

interface DemoAuthContextType {
  isSignedIn: boolean;
  user: { firstName: string; fullName: string; imageUrl: string | null; primaryEmailAddress: { emailAddress: string } };
}

const DemoAuthContext = createContext<DemoAuthContextType>({
  isSignedIn: true,
  user: {
    firstName: "Alex",
    fullName: "Alex Johnson",
    imageUrl: null,
    primaryEmailAddress: { emailAddress: "alex@example.com" },
  },
});

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <DemoAuthContext.Provider
      value={{
        isSignedIn: true,
        user: {
          firstName: "Alex",
          fullName: "Alex Johnson",
          imageUrl: null,
          primaryEmailAddress: { emailAddress: "alex@example.com" },
        },
      }}
    >
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  return useContext(DemoAuthContext);
}
