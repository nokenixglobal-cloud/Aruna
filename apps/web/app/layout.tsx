//==================================
// apps/web/app/layout.tsx
//==================================

import type { Metadata } from "next";
import Script from "next/script";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

import "./globals.css";

import { ThemeProvider } from "@/components/ui/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "Nokenik Dashboard",
  description: "Dashboard Multi Unit Usaha",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const savedMode = localStorage.getItem("aruna-theme-mode");
                const mode =
                  savedMode === "light" || savedMode === "dark"
                    ? savedMode
                    : window.matchMedia("(prefers-color-scheme: dark)").matches
                      ? "dark"
                      : "light";

                document.documentElement.classList.toggle("dark", mode === "dark");
                document.documentElement.classList.toggle("light", mode === "light");
                document.documentElement.dataset.themeMode = mode;
              } catch {}
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}