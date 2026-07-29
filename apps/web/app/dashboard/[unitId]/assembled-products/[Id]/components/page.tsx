//=====================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\assembled-products\[Id]\components\page.tsx
//=====================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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

export default function AssembledComponentsPage() {
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<ComponentItem[]>([]);

  useEffect(() => {
    fetch(`/api/assembled-products/${id}/components`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => setItems(res.data ?? []));
  }, [id]);

  const addItem = () =>
    setItems([...items, { name: "", unit_id: "", qty: 1, cost: 0 }]);

  const save = async () => {
    await fetch(`/api/assembled-products/${id}/components`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(items),
    });
  };

  return (
    <div className="px-4 pb-32 space-y-6">
      <h2 className="text-xl font-semibold">Komponen & Bahan</h2>

      {items.map((c, i) => (
        <div key={i} className="grid md:grid-cols-5 gap-3 items-end">
          <TextInput
            label="Nama Bahan"
            value={c.name}
            onChange={(v) => {
              const x = [...items];
              x[i].name = v as string;
              setItems(x);
            }}
          />
          <SelectDropdown label="Satuan" items={[]} />
          <TextInput type="number" label="Qty" value={c.qty} />
          <TextInput type="number" label="Biaya / Unit" value={c.cost} />
          <ActionButton variant="destructive" icon={Trash2} />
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
