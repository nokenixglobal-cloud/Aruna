"use client";

import { CalendarDays, Megaphone, Save } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import type { HeaderAnnouncementForm } from "../types/header-announcements.types";

type Props = {
  open: boolean;
  form: HeaderAnnouncementForm;
  saving: boolean;
  isEditing: boolean;
  onClose: () => void;
  onChange: <K extends keyof HeaderAnnouncementForm>(field: K, value: HeaderAnnouncementForm[K]) => void;
  onSave: () => void;
};

export default function AnnouncementForm({ open, form, saving, isEditing, onClose, onChange, onSave }: Props) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit pengumuman" : "Pengumuman baru"}
      description="Teks ini akan tampil bergantian pada ticker di header marketplace."
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <ActionButton variant="secondary" onClick={onClose} disabled={saving}>Batal</ActionButton>
          <ActionButton icon={Save} onClick={onSave} loading={saving} disabled={!form.message.trim()}>
            {isEditing ? "Simpan perubahan" : "Simpan pengumuman"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">
        <TextAreaInput
          label="Teks pengumuman"
          value={form.message}
          onChange={(value) => onChange("message", value)}
          placeholder="Contoh: Gratis ongkir untuk wilayah Papua hari ini"
          rows={3}
          required
          helperText={`${form.message.length}/350 karakter`}
          iconLeft={<Megaphone size={16} />}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <DatePicker
            label="Mulai tampil (opsional)"
            value={form.starts_at}
            onChange={(value) => onChange("starts_at", value ?? "")}
            placeholder="Pilih tanggal mulai"
            icon={<CalendarDays size={16} />}
          />
          <DatePicker
            label="Berakhir (opsional)"
            value={form.ends_at}
            onChange={(value) => onChange("ends_at", value ?? "")}
            placeholder="Pilih tanggal akhir"
            icon={<CalendarDays size={16} />}
          />
        </div>

        <TextInput
          label="Urutan tampil"
          type="number"
          min={0}
          value={form.sort_order}
          onChange={(value) => onChange("sort_order", value)}
          placeholder="0"
          helperText="Angka lebih kecil akan tampil lebih dahulu."
          iconLeft={<span className="text-xs font-bold">#</span>}
        />

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
          <span>
            <span className="block text-sm font-semibold text-[var(--fg)]">Aktifkan pengumuman</span>
            <span className="mt-1 block text-xs text-[var(--text-soft)]">Pengumuman aktif akan tampil sesuai jadwalnya.</span>
          </span>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(event) => onChange("is_active", event.target.checked)}
            className="h-5 w-5 accent-[var(--brand-primary)]"
          />
        </label>
      </div>
    </Drawer>
  );
}
