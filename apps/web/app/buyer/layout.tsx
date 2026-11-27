//============================
// apps\web\app\buyer\layout.tsx
//============================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CreditCard, Home, MessageCircle, ShoppingBag, ShoppingCart } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";

const buyerNav = [
  { href: "/buyer", label: "Beranda", icon: Home },
  { href: "/buyer/cart", label: "Keranjang", icon: ShoppingCart },
  { href: "/buyer/checkout", label: "Checkout", icon: CreditCard },
  { href: "/buyer/chat", label: "Pesan", icon: MessageCircle },
];

const pageCopy: Record<string, { title: string; subtitle: string; icon: typeof ShoppingBag; badge: string }> = {
  "/buyer": {
    title: "Ruang Belanja",
    subtitle: "Kelola belanja, percakapan, dan pesanan Anda dari satu tempat.",
    icon: ShoppingBag,
    badge: "AKUN PEMBELI",
  },
  "/buyer/cart": {
    title: "Keranjang Belanja",
    subtitle: "Tinjau pilihan produk Anda sebelum melanjutkan ke checkout.",
    icon: ShoppingCart,
    badge: "BELANJA ANDA",
  },
  "/buyer/checkout": {
    title: "Checkout",
    subtitle: "Periksa penerima, layanan pengiriman, dan ringkasan pesanan.",
    icon: ShoppingBag,
    badge: "LANGKAH PEMBAYARAN",
  },
  "/buyer/chat": {
    title: "Pesan dengan Penjual",
    subtitle: "Lanjutkan percakapan terkait produk dan pesanan Anda.",
    icon: MessageCircle,
    badge: "PUSAT PESAN",
  },
};

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const page = pageCopy[pathname] ?? pageCopy["/buyer"];
  const isChatRoute = pathname === "/buyer/chat";

  return (
    <main className={`relative bg-[var(--surface-soft)] text-[var(--fg)] ${isChatRoute ? "h-dvh overflow-hidden" : "min-h-screen overflow-hidden"}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-[var(--brand-primary-soft)]/60 via-[var(--surface-soft)]/30 to-transparent" />
      <div className={isChatRoute ? "relative h-full w-full" : "relative mx-auto w-full max-w-[1536px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8"}>
        {!isChatRoute && <PageHeader
          title={page.title}
          subtitle={page.subtitle}
          icon={page.icon}
          badge={page.badge}
          gradient
          actions={
            <Link href="/products" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--fg)] shadow-sm transition hover:border-[var(--brand-primary)]/40 hover:text-[var(--brand-primary)]">
              Jelajahi produk <ArrowUpRight size={16} />
            </Link>
          }
          className="mb-5 sm:mb-6"
        />}

        {!isChatRoute && <nav aria-label="Navigasi pembeli" className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/90 p-2 shadow-sm backdrop-blur sm:mb-8">
          {buyerNav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/buyer" && pathname.startsWith(`${href}/`)) || (href === "/buyer/chat" && pathname.startsWith("/buyer/chat"));
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${active ? "bg-[var(--brand-primary)] text-white shadow-sm" : "text-[var(--text-soft)] hover:bg-[var(--surface-soft)] hover:text-[var(--fg)]"}`}>
                <Icon size={17} /> {label}
              </Link>
            );
          })}
          <Link href="/profile" className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--fg)]">Profil</Link>
        </nav>}

        {children}
      </div>
    </main>
  );
}
