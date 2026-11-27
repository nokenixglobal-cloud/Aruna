//======================================================================
//apps\web\shared\marketplace\chat\components\ChatProductMessageCard.tsx
//======================================================================

"use client";

import Link from "next/link";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import SmartImage from "@/components/ui/common/SmartImage";
import type { ChatProductContext } from "../types/chat.types";

const FILE_BASE = (process.env.NEXT_PUBLIC_FILE_URL || "http://localhost:4000").replace(/\/$/, "");

function resolveProductImage(image?: string | null) {
  const value = image?.trim();
  if (!value) return null;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  return `${FILE_BASE}${value.startsWith("/") ? "" : "/"}${value}`;
}

export default function ChatProductMessageCard({ product }: { product: ChatProductContext }) {
  const price = Number(product.price ?? 0);
  return (
    <Link href={product.href} className="group mt-2 block w-[min(100%,360px)] overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--fg)] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex gap-3 p-3">
        <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]">
          <SmartImage src={resolveProductImage(product.image_url)} alt={product.name} className="h-full w-full object-cover" sizes="76px" fallback={<ImageIcon size={22} />} />
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--brand-primary)]">Produk yang ditanyakan</p>
          <p className="mt-1 line-clamp-2 text-sm font-bold leading-5">{product.name}</p>
          {product.product_source === "ASSEMBLED" ? (
            <p className="mt-1 text-xs font-semibold text-[var(--text-soft)]">Harga dihitung sesuai ukuran</p>
          ) : price > 0 ? (
            <p className="mt-1 text-xs font-semibold text-[var(--text-soft)]">{product.has_variants ? "Mulai " : ""}Rp {price.toLocaleString("id-ID")}</p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--border-soft)] bg-[var(--surface-soft)]/70 px-3 py-2 text-[10px] font-semibold text-[var(--brand-primary)]">
        <span>Lihat detail produk</span>
        <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
