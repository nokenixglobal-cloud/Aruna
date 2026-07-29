//==================================
// D:\aruna\apps\web\app\layout.tsx
//==================================

import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import AuthGate from "../components/public/auth/AuthGate";

// =======================
// Metadata (SERVER SIDE)
// =======================
export const metadata: Metadata = {
  title: "Nokenik Dashboard",
  description: "Dashboard Multi Unit Usaha",
};

// =======================
// Theme Wrapper (CLIENT)
// =======================
function ClientWrapper({ children }: { children: React.ReactNode }) {
  "use client";
  const { ThemeProvider } = require("@/components/ui/theme/ThemeProvider");
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthGate />
      {children}
    </ThemeProvider>
  );
}

// =======================
// Root Layout (SERVER)
// =======================
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body
        className="
          antialiased
          transition-all
          duration-300
          bg-background
          text-foreground
          min-h-screen
        "
      >
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}
