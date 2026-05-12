"use client";

const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const demoUser = {
  firstName: "Alex",
  fullName: "Alex Johnson",
  imageUrl: null as string | null,
  primaryEmailAddress: { emailAddress: "alex@example.com" },
};

export function useAppUser() {
  if (isDemo) {
    return { user: demoUser, isLoaded: true, isSignedIn: true };
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useUser } = require("@clerk/nextjs");
  return useUser();
}
