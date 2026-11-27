//============================
// apps\web\app\buyer\page.tsx
//============================

import Link from "next/link";
import { ArrowRight, MessageCircle, PackageSearch, ShoppingCart, UserRound } from "lucide-react";

const destinations = [
  {
    href: "/buyer/cart",
    title: "Keranjang belanja",
    description: "Tinjau produk, ubah jumlah, lalu lanjutkan ke checkout.",
    action: "Buka keranjang",
    icon: ShoppingCart,
    accent: "text-[var(--brand-primary)] bg-[var(--brand-primary-soft)]",
  },
  {
    href: "/buyer/chat",
    title: "Pesan dengan penjual",
    description: "Tanyakan detail produk atau lanjutkan percakapan Anda.",
    action: "Buka pesan",
    icon: MessageCircle,
    accent: "text-sky-700 bg-sky-500/10 dark:text-sky-300",
  },
  {
    href: "/profile/orders",
    title: "Pesanan saya",
    description: "Lihat status dan riwayat pesanan dari akun Anda.",
    action: "Lihat pesanan",
    icon: PackageSearch,
    accent: "text-emerald-700 bg-emerald-500/10 dark:text-emerald-300",
  },
  {
    href: "/profile",
    title: "Profil dan alamat",
    description: "Perbarui informasi pribadi dan alamat pengiriman.",
    action: "Kelola profil",
    icon: UserRound,
    accent: "text-violet-700 bg-violet-500/10 dark:text-violet-300",
  },
];

export default function BuyerHomePage() {
  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--brand-primary)]">Pusat aktivitas</p>
            <h2 className="mt-2 text-xl font-extrabold text-[var(--fg)] sm:text-2xl">Mau melanjutkan ke mana?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-soft)]">Semua kebutuhan belanja dan komunikasi dengan penjual tersedia di sini.</p>
          </div>
          <Link href="/products" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105">Cari produk <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Menu pembeli">
        {destinations.map(({ href, title, description, action, icon: Icon, accent }) => (
          <Link key={href} href={href} className="group flex min-h-56 flex-col rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/30 hover:shadow-lg">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent}`}><Icon size={22} /></span>
            <h3 className="mt-5 text-base font-bold text-[var(--fg)]">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-[var(--text-soft)]">{description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-primary)]">{action}<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </section>
    </div>
  );
}
