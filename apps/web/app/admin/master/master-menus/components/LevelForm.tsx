"use client";

import { AlignLeft, Check, Eye, Hash, Layers3, X } from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import type { LevelFormProps } from "../types/master-menu.types";

export default function LevelForm({ form, loading = false, onChange, onSubmit, onCancel }: LevelFormProps) {
  const preview = form.level === 0 ? "Base Menu" : `Menu Level ${form.level}`;

  return (
    <Drawer
      open
      size="md"
      title="Tambah Menu Level"
      description="Tentukan nama, nomor, dan deskripsi level untuk mengelompokkan Master Menu."
      onClose={onCancel}
      showClose={!loading}
      closeOnEscape={!loading}
      closeOnOverlayClick={!loading}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth disabled={loading} onClick={onCancel}>
            Batal
          </ActionButton>
          <ActionButton icon={Check} fullWidth disabled={loading || !form.name.trim()} onClick={onSubmit}>
            Simpan
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-4">
        <TextInput
          label="Nama Level"
          placeholder="Contoh: Parent Menu"
          iconLeft={<Layers3 size={16} />}
          value={form.name}
          onChange={(value) => onChange("name", value)}
          disabled={loading}
        />
        <TextInput
          type="number"
          label="Nomor Level"
          placeholder="Contoh: 1"
          iconLeft={<Hash size={16} />}
          value={form.level}
          onChange={(value) => onChange("level", Number(value))}
          disabled={loading}
        />
        <TextInput
          label="Deskripsi"
          placeholder="Contoh: Menu utama yang tampil di navigasi"
          iconLeft={<AlignLeft size={16} />}
          value={form.description}
          onChange={(value) => onChange("description", value)}
          disabled={loading}
        />
        <TextInput label="Pratinjau" placeholder="Pratinjau nama level" iconLeft={<Eye size={16} />} value={preview} disabled />
      </div>
    </Drawer>
  );
}
