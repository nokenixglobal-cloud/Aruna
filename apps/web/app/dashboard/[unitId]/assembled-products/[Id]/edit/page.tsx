//===============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\assembled-products\[Id]\edit\page.tsx
//===============================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Save, ArrowLeft } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";

export default function EditAssembledProductPage() {
  const { tenantId, id } = useParams<{ tenantId: string; id: string }>();
  const router = useRouter();

  const [name, setName] = useState("");
  const [productionType, setProductionType] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/assembled-products/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => {
        setName(res.data.name);
        setProductionType(res.data.production_type);
        setDescription(res.data.description ?? "");
      });
  }, [id]);

  const save = async () => {
    setLoading(true);
    await fetch(`/api/assembled-products/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, productionType, description }),
    });
    router.back();
  };

  return (
    <div className="px-4 pb-32 space-y-6">
      <PageHeader
        title="Edit Produk Rakitan"
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <div className="rounded-2xl border p-6 space-y-4">
        <TextInput label="Nama Rakitan" 
          value={name} 
          onChange={(v) => setName(v as string)}
        />
        <SelectDropdown
          label="Tipe Produksi"
          value={productionType}
          onChange={(v) => setProductionType(v as string)}
          items={[
            { label: "Custom", value: "custom" },
            { label: "Semi Custom", value: "semi_custom" },
            { label: "Massal", value: "mass_production" },
          ]}
        />
        <TextAreaInput
          label="Catatan Produksi"
          rows={6}
          value={description}
          onChange={setDescription}
        />
      </div>

      <div className="flex justify-end">
        <ActionButton loading={loading} icon={Save} onClick={save}>
          Simpan Perubahan
        </ActionButton>
      </div>
    </div>
  );
}
