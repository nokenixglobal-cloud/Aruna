//====================================================================================
// D:\aruna\apps\web\components\company\units\setting\UnitBankAccountSelectorSection.tsx
//====================================================================================

"use client";

import { useEffect, useState } from "react";
import { Landmark, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SectionTitle from "@/components/ui/common/SectionTitle";

/* ================= TYPES ================= */
type RekeningCompany = {
  id: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  account_alias?: string;
  is_default: boolean;
};

interface Props {
  showHeader?: boolean;
  unitId: string;
  companyId: string;
}

export default function UnitBankAccountSelectorSection({
  showHeader = true,
  unitId,
  companyId,
}: Props) {
  const router = useRouter();

  const [rekeningList, setRekeningList] = useState<RekeningCompany[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const maskRekening = (rek: string) =>
    rek.length > 4 ? "****" + rek.slice(-4) : rek;

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/bank-accounts`,
          { credentials: "include" }
        );

        const json = await res.json();
        setRekeningList(json.data || []);

        const active = json.data?.find((r: any) => r.is_selected_for_unit);
        if (active) setSelectedId(active.id);
      } catch (e) {
        console.error("Gagal load rekening company", e);
      }
    };

    load();
  }, [companyId]);

  const handleSelect = async (id: string) => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/units/${unitId}/bank-account`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bank_account_id: id }),
        }
      );

      setSelectedId(id);
    } catch (e) {
      console.error("Gagal set rekening unit", e);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {showHeader && (
        <PageHeader
          title="Rekening Operasional Unit"
          subtitle="Pilih rekening perusahaan yang digunakan unit ini"
          icon={<Landmark size={24} />}
          gradient
          className="mt-3"          
          actions={
            <ActionButton
              variant="outline"
              icon={<ArrowLeft size={18} />}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      <GlassCard className="p-10 rounded-3xl space-y-6">
        <SectionTitle title="Daftar Rekening Perusahaan" />

        {rekeningList.length === 0 ? (
          <EmptyState title="Belum ada rekening perusahaan tersedia" />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {rekeningList.map((r) => {
              const active = selectedId === r.id;
              return (
                <GlassCard
                  key={r.id}
                  className={`p-6 space-y-2 border ${
                    active ? "border-primary" : "border-transparent"
                  }`}
                >
                  <div className="font-semibold text-primary flex items-center justify-between">
                    {r.account_alias || r.bank_name}
                    {active && (
                      <span className="flex items-center gap-1 text-xs text-primary">
                        <CheckCircle2 size={14} /> Digunakan Unit
                      </span>
                    )}
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Bank: {r.bank_name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    No Rek: {maskRekening(r.account_number)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    a.n. {r.account_holder}
                  </div>

                  <div className="pt-3">
                    {!active && (
                      <ActionButton
                        size="sm"
                        variant="outline"
                        onClick={() => handleSelect(r.id)}
                      >
                        Gunakan Rekening Ini
                      </ActionButton>
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
