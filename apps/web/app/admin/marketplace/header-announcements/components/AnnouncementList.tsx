"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Megaphone, Pencil, Search, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";
import type { HeaderAnnouncement } from "../types/header-announcements.types";

type Props = {
  items: HeaderAnnouncement[];
  onEdit: (item: HeaderAnnouncement) => void;
  onToggle: (item: HeaderAnnouncement) => void;
  onDelete: (item: HeaderAnnouncement) => void;
};

function dateLabel(value: string | null) {
  return value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "medium" }) : null;
}

export default function AnnouncementList({ items, onEdit, onToggle, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return query ? items.filter((item) => item.message.toLocaleLowerCase("id-ID").includes(query)) : items;
  }, [items, search]);

  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle title="Daftar pengumuman" subtitle="Urutan yang diatur di sini menentukan urutan tayang di header." />
        <div className="w-full sm:max-w-sm">
          <SearchInput value={search} onChange={setSearch} placeholder="Cari teks pengumuman..." aria-label="Cari pengumuman" />
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {visibleItems.length ? visibleItems.map((item) => {
          const start = dateLabel(item.starts_at);
          const end = dateLabel(item.ends_at);
          return (
            <article key={item.id} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-4 transition hover:border-[var(--brand-primary)]/40 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Megaphone size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold leading-6 text-[var(--fg)]">{item.message}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--text-soft)]">
                      <span className="rounded-lg bg-[var(--surface-soft)] px-2 py-1">Urutan {item.sort_order}</span>
                      {(start || end) && <span className="inline-flex items-center gap-1"><CalendarDays size={13} />{start || "Tanpa awal"} – {end || "Tanpa akhir"}</span>}
                      {!start && !end && <span>Tampil tanpa batas tanggal</span>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <StatusPill status={item.is_active ? "active" : "inactive"} size="xs" variant="soft" />
                  <ActionButton variant="secondary" size="sm" onClick={() => onToggle(item)}>{item.is_active ? "Nonaktifkan" : "Aktifkan"}</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={() => onEdit(item)}><Pencil size={14} />Edit</ActionButton>
                  <ActionButton variant="danger" size="sm" onClick={() => onDelete(item)}><Trash2 size={14} />Hapus</ActionButton>
                </div>
              </div>
            </article>
          );
        }) : (
          <div className="rounded-2xl border border-dashed border-[var(--border-soft)] px-5 py-12 text-center">
            <Search size={24} className="mx-auto text-[var(--text-soft)]" />
            <p className="mt-3 text-sm font-semibold text-[var(--fg)]">Pengumuman tidak ditemukan</p>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Coba kata kunci lain atau tambahkan pengumuman baru.</p>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
