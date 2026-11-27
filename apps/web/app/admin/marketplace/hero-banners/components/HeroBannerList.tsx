"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Image as ImageIcon, Pencil, Search, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";
import type { MarketplaceHeroBanner } from "../types/hero-banners.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const API_ORIGIN = (() => { try { return new URL(API_URL).origin; } catch { return ""; } })();
function resolveImage(url: string) {
  if (!url || /^(https?:)?\/\//i.test(url)) return url;
  return url.startsWith("/uploads/") ? `${API_ORIGIN}${url}` : url;
}
function dateLabel(value: string | null) { return value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "medium" }) : null; }

type Props = { items: MarketplaceHeroBanner[]; onEdit: (item: MarketplaceHeroBanner) => void; onToggle: (item: MarketplaceHeroBanner) => void; onDelete: (item: MarketplaceHeroBanner) => void };

export default function HeroBannerList({ items, onEdit, onToggle, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return query ? items.filter((item) => [item.title, item.subtitle, item.image_alt].some((value) => value?.toLocaleLowerCase("id-ID").includes(query))) : items;
  }, [items, search]);

  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><SectionTitle title="Daftar banner" subtitle="Urutkan materi visual dan atur banner yang sedang ditayangkan." /><div className="w-full sm:max-w-sm"><SearchInput value={search} onChange={setSearch} placeholder="Cari judul banner..." aria-label="Cari banner" /></div></div>
      <div className="mt-5 space-y-3">
        {visibleItems.length ? visibleItems.map((item) => {
          const start = dateLabel(item.starts_at); const end = dateLabel(item.ends_at);
          return (
            <article key={item.id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-3 transition hover:border-[var(--brand-primary)]/40 sm:p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="relative aspect-[16/5] w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-soft)] md:w-56">
                  <img src={resolveImage(item.image_url)} alt={item.image_alt || item.title || "Banner marketplace"} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-[var(--fg)]">{item.title || "Banner tanpa judul"}</h3><StatusPill status={item.is_active ? "active" : "inactive"} size="xs" variant="soft" /></div>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--text-soft)]">{item.subtitle || item.image_alt || "Gambar banner marketplace"}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-soft)]"><span className="rounded-lg bg-[var(--surface-soft)] px-2 py-1">Urutan {item.sort_order}</span>{item.button_text && <span>Tombol: {item.button_text}</span>}{(start || end) ? <span className="inline-flex items-center gap-1"><CalendarDays size={12} />{start || "Tanpa awal"} – {end || "Tanpa akhir"}</span> : <span>Tampil tanpa batas tanggal</span>}</div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <ActionButton variant="secondary" size="sm" onClick={() => onToggle(item)}>{item.is_active ? "Nonaktifkan" : "Aktifkan"}</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={() => onEdit(item)}><Pencil size={14} />Edit</ActionButton>
                  <ActionButton variant="danger" size="sm" onClick={() => onDelete(item)}><Trash2 size={14} />Hapus</ActionButton>
                </div>
              </div>
            </article>
          );
        }) : <div className="rounded-2xl border border-dashed border-[var(--border-soft)] px-5 py-12 text-center"><Search size={24} className="mx-auto text-[var(--text-soft)]" /><p className="mt-3 text-sm font-semibold text-[var(--fg)]">Banner tidak ditemukan</p><p className="mt-1 text-xs text-[var(--text-soft)]">Coba kata kunci lain atau tambahkan banner baru.</p></div>}
      </div>
    </GlassCard>
  );
}
