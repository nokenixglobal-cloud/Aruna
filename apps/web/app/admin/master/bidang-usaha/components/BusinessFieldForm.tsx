"use client";

import { createElement } from "react";
import { AlignLeft, Briefcase, Check, Hash, Image, ListOrdered, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import { getIcon, ICON_OPTIONS } from "@/constants/icons";
import type { BusinessFieldFormProps } from "../types/business-field.types";

export default function BusinessFieldForm({
  form,
  editing,
  loading = false,
  onChange,
  onSubmit,
  onCancel,
}: BusinessFieldFormProps) {
  const blocked = loading;

  return (
    <Drawer
      open
      size="md"
      title={editing ? "Edit Bidang Usaha" : "Tambah Bidang Usaha"}
      description="Isi kode dan nama bidang usaha, lalu tentukan ikon, urutan, dan keterangannya."
      onClose={onCancel}
      showClose={!blocked}
      closeOnEscape={!blocked}
      closeOnOverlayClick={!blocked}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth disabled={blocked} onClick={onCancel}>Batal</ActionButton>
          <ActionButton icon={Check} fullWidth loading={loading} disabled={blocked || !form.kode.trim() || !form.nama.trim()} onClick={onSubmit}>
            Simpan
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-4">
        <TextInput label="Kode" placeholder="Contoh: MNF" iconLeft={<Hash size={16} />} value={form.kode} disabled={blocked} onChange={(value) => onChange("kode", value)} />
        <TextInput label="Nama Bidang Usaha" placeholder="Contoh: Manufaktur" iconLeft={<Briefcase size={16} />} value={form.nama} disabled={blocked} onChange={(value) => onChange("nama", value)} />
        <SearchableSelect label="Ikon" placeholder="Pilih ikon" icon={createElement(getIcon(form.icon) ?? Image, { size: 16, "aria-hidden": true })} options={ICON_OPTIONS} value={form.icon} disabled={blocked} onChange={(value) => onChange("icon", String(value ?? ""))} />
        <TextInput type="number" label="Urutan" placeholder="Contoh: 1" iconLeft={<ListOrdered size={16} />} value={form.sort_order} disabled={blocked} onChange={(value) => onChange("sort_order", Number(value))} />
        <TextInput label="Keterangan" placeholder="Contoh: Industri pengolahan dan produksi" iconLeft={<AlignLeft size={16} />} value={form.keterangan} disabled={blocked} onChange={(value) => onChange("keterangan", value)} />
      </div>
    </Drawer>
  );
}
