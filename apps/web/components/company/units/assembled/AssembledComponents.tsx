//=============================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledComponents.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

type ComponentItem = {
  id?: string;
  name: string;
  unit_id: string;
  qty: number;
  cost: number;
};

type Props = {
  unitId: string;
  assembledId: string;
};

export default function AssembledComponents({
  unitId,
  assembledId,
}: Props) {
  const [items, setItems] = useState<ComponentItem[]>([]);

  /* ================= LOAD ================= */
  useEffect(() => {
    fetch(`/api/${unitId}/assembled-products/${assembledId}/components`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => setItems(res.data ?? []));
  }, [unitId, assembledId]);

  /* ================= ACTION ================= */

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { name: "", unit_id: "", qty: 1, cost: 0 },
    ]);

  const updateItem = (index: number, data: Partial<ComponentItem>) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, ...data } : item
      )
    );
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const save = async () => {
    await fetch(
      `/api/${unitId}/assembled-products/${assembledId}/components`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(items),
      }
    );
  };

  /* ================= RENDER ================= */

  return (
    <div className="px-4 pb-32 space-y-6">
      <h2 className="text-xl font-semibold">Komponen & Bahan</h2>

      {items.map((c, i) => (
        <div key={i} className="grid md:grid-cols-5 gap-3 items-end">
          <TextInput
            label="Nama Bahan"
            value={c.name}
            onChange={(v) =>
              updateItem(i, { name: String(v) })
            }
          />

          <SelectDropdown
            label="Satuan"
            items={[]} // nanti bisa isi dari master unit
            value={c.unit_id}
            onChange={(v) =>
              updateItem(i, { unit_id: v as string })
            }
          />

          <TextInput
            type="number"
            label="Qty"
            value={c.qty}
            onChange={(v) =>
              updateItem(i, { qty: Number(v) })
            }
          />

          <TextInput
            type="number"
            label="Biaya / Unit"
            value={c.cost}
            onChange={(v) =>
              updateItem(i, { cost: Number(v) })
            }
          />

          <ActionButton
            variant="destructive"
            icon={Trash2}
            onClick={() => removeItem(i)}
          />
        </div>
      ))}

      <div className="flex gap-2">
        <ActionButton icon={Plus} onClick={addItem}>
          Tambah Komponen
        </ActionButton>

        <ActionButton variant="primary" onClick={save}>
          Simpan Komponen
        </ActionButton>
      </div>
    </div>
  );
}