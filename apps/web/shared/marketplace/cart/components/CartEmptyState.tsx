import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import EmptyState from "@/components/ui/common/EmptyState";

export default function CartEmptyState() {
  return <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] px-5 py-12 text-center shadow-sm sm:py-16">
    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><ShoppingBag size={28} /></span>
    <EmptyState title="Keranjang masih kosong" description="Jelajahi marketplace dan tambahkan produk yang ingin Anda beli." />
    <Link href="/products" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105">Jelajahi produk</Link>
  </div>;
}
