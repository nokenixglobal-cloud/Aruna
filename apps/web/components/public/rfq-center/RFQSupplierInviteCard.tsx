//================================================================
// apps\web\components\public\rfq-center\RFQSupplierInviteCard.tsx
//================================================================

"use client";

import { XCircle } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";

type Supplier = {
  id: number;
  name: string;
  email?: string;
};

type Props = {
  invitedSuppliers: Supplier[];
  setInvitedSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
};

export default function RFQSupplierInviteCard({
  invitedSuppliers,
  setInvitedSuppliers,
}: Props) {
  const addSupplier = (supplier: Supplier) => {
    if (invitedSuppliers.find((s) => s.id === supplier.id)) return;
    setInvitedSuppliers((prev) => [...prev, supplier]);
  };

  const removeSupplier = (id: number) =>
    setInvitedSuppliers((prev) => prev.filter((s) => s.id !== id));

  return (
    <GlassCard className="p-8">
      <FormSection title="Undang Supplier (RFQ Tertutup)">

        <AutoCompleteInput
          label="Cari & Pilih Supplier"
          fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/marketplace/tenants`}
          valueKey="id"
          labelKey="name"
          onSelect={addSupplier}
          onChange={() => {}}
        />

        {invitedSuppliers.length > 0 && (
          <div className="mt-6 space-y-3">
            {invitedSuppliers.map((s) => (
              <div
                key={s.id}
                className="
                  flex justify-between items-center px-4 py-3 rounded-lg
                  bg-white/60 dark:bg-white/5
                  border border-slate-200 dark:border-white/10
                "
              >
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs opacity-60">
                    {s.email || "Supplier Terdaftar"}
                  </p>
                </div>

                <XCircle
                  size={18}
                  className="cursor-pointer text-red-500"
                  onClick={() => removeSupplier(s.id)}
                />
              </div>
            ))}
          </div>
        )}

      </FormSection>
    </GlassCard>
  );
}
