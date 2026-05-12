import type { Metadata } from "next";
import { DemoAuthProvider } from "@/lib/demo-auth";
import "./globals.css";

const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const metadata: Metadata = {
  title: "ESC Movement — Every Second Counts",
  description: "Earn USDT by watching ads. Every second counts.",
  icons: { icon: "/favicon.ico" },
};

async function ProductionLayout({ children }: { children: React.ReactNode }) {
  const { ClerkProvider } = await import("@clerk/nextjs");
  return <ClerkProvider>{children}</ClerkProvider>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {isDemo ? (
          <DemoAuthProvider>{children}</DemoAuthProvider>
        ) : (
          <ProductionLayout>{children}</ProductionLayout>
        )}
      </body>
    </html>
  );
}
