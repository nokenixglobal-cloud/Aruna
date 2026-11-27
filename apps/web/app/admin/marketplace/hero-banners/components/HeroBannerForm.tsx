"use client";

import { CalendarDays, ImagePlus, Link2, ListOrdered, Text, Type } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import UploadField from "@/components/ui/forms/UploadField";
import type { MarketplaceHeroBanner, MarketplaceHeroBannerForm as FormData } from "../types/hero-banners.types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
const API_ORIGIN = (() => { try { return new URL(API_URL).origin; } catch { return ""; } })();
function resolveImage(url: string) {
  if (!url || /^(https?:)?\/\//i.test(url)) return url;
  return url.startsWith("/uploads/") ? `${API_ORIGIN}${url}` : url;
}

type Props = {
  open: boolean;
  selected: MarketplaceHeroBanner | null;
  form: FormData;
  saving: boolean;
  imageFile: File | null;
  onClose: () => void;
  onChange: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
  onImageChange: (file: File | null) => void;
  onSave: () => void;
};

export default function HeroBannerForm({ open, selected, form, saving, imageFile, onClose, onChange, onImageChange, onSave }: Props) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={selected ? "Edit banner hero" : "Banner hero baru"}
      description="Atur materi visual yang tampil bergantian pada halaman produk marketplace."
      size="lg"
      closeOnOverlayClick={!saving}
      closeOnEscape={!saving}
      footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={onClose} disabled={saving}>Batal</ActionButton><ActionButton icon={<ImagePlus size={16} />} onClick={onSave} loading={saving} disabled={saving || (!form.image_url && !imageFile)}>{selected ? "Simpan perubahan" : "Simpan banner"}</ActionButton></div>}
    >
      <div className="space-y-6">
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2"><ImagePlus size={17} className="text-[var(--brand-primary)]" /><h3 className="text-sm font-bold text-[var(--fg)]">Visual banner</h3></div>
          <UploadField
            key={`${open}-${selected?.id ?? "new"}`}
            label="Gambar banner"
            description="Gunakan gambar horizontal, idealnya rasio 16:5. Format JPG, PNG, atau WEBP; maksimal 8 MB."
            accept="image/png,image/jpeg,image/webp"
            maxSizeMB={8}
            multiple={false}
            layout="banner"
            previewUrls={form.image_url ? [resolveImage(form.image_url)] : []}
            onChange={(files: File[]) => onImageChange(files[0] ?? null)}
          />
          <TextInput label="Deskripsi gambar (alt text)" value={form.image_alt} placeholder="Contoh: Promo produk lokal pilihan" iconLeft={<Text size={16} />} onChange={(value) => onChange("image_alt", value)} />
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2"><Type size={17} className="text-[var(--brand-primary)]" /><h3 className="text-sm font-bold text-[var(--fg)]">Teks dan tombol</h3></div>
          <TextInput label="Judul banner (opsional)" value={form.title} placeholder="Contoh: Produk lokal, kualitas unggul" iconLeft={<Type size={16} />} onChange={(value) => onChange("title", value)} />
          <TextAreaInput label="Deskripsi singkat (opsional)" value={form.subtitle} placeholder="Tambahkan kalimat pendukung yang akan tampil di atas gambar." rows={3} iconLeft={<Text size={16} />} onChange={(value) => onChange("subtitle", value)} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Teks tombol (opsional)" value={form.button_text} placeholder="Contoh: Jelajahi produk" iconLeft={<Type size={16} />} onChange={(value) => onChange("button_text", value)} />
            <TextInput label="Tautan tombol (opsional)" value={form.button_url} placeholder="/products atau https://..." iconLeft={<Link2 size={16} />} onChange={(value) => onChange("button_url", value)} />
          </div>
          <p className="-mt-2 text-[11px] leading-5 text-[var(--text-soft)]">Teks dan tautan tombol harus diisi berpasangan. Tautan dapat berupa halaman internal atau URL https.</p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border-soft)] pb-2"><CalendarDays size={17} className="text-[var(--brand-primary)]" /><h3 className="text-sm font-bold text-[var(--fg)]">Penayangan</h3></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <DatePicker label="Mulai tampil (opsional)" value={form.starts_at} onChange={(value) => onChange("starts_at", value ?? "")} placeholder="Pilih tanggal mulai" icon={<CalendarDays size={16} />} />
            <DatePicker label="Berakhir (opsional)" value={form.ends_at} onChange={(value) => onChange("ends_at", value ?? "")} placeholder="Pilih tanggal akhir" icon={<CalendarDays size={16} />} />
          </div>
          <TextInput label="Urutan tampil" type="number" min={0} value={form.sort_order} placeholder="0" helperText="Angka yang lebih kecil tampil lebih dahulu." iconLeft={<ListOrdered size={16} />} onChange={(value) => onChange("sort_order", value)} />
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
            <span><span className="block text-sm font-semibold text-[var(--fg)]">Aktifkan banner</span><span className="mt-1 block text-xs text-[var(--text-soft)]">Banner aktif akan muncul sesuai urutan dan jadwal.</span></span>
            <input type="checkbox" checked={form.is_active} onChange={(event) => onChange("is_active", event.target.checked)} className="h-5 w-5 accent-[var(--brand-primary)]" />
          </label>
        </section>
      </div>
    </Drawer>
  );
}
