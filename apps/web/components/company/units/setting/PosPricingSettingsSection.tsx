//======================================================================================
// D:\aruna\apps\web\components\company\units\setting\PosPricingSettingsSection.tsx
//======================================================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Percent, Settings2 } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";

interface Props {
  showHeader?: boolean;
}

export default function PosPricingSettingsSection({ showHeader = true }: Props) {
  const router = useRouter();
  const params = useParams();
  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  /* ================= STATE ================= */

  const [loading, setLoading] = useState(false);

  const [useTax, setUseTax] = useState(true);
  const [taxRate, setTaxRate] = useState("0");

  const [useService, setUseService] = useState(false);
  const [serviceRate, setServiceRate] = useState("0");

  const [useDiscount, setUseDiscount] = useState(true);
  const [defaultDiscount, setDefaultDiscount] = useState("0");

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (!unitId) return;

    const fetchData = async () => {
      try {
        const res = await fetch(
          `/api/seller/${unitId}/settings/pos-pricing`
        );
        const data = await res.json();

        setUseTax(data.is_tax_enabled);
        setTaxRate(String(data.tax_rate));

        setUseService(data.is_service_enabled);
        setServiceRate(String(data.service_rate));

        setUseDiscount(data.is_discount_enabled);
        setDefaultDiscount(String(data.default_discount));
      } catch (err) {
        console.error("Load POS settings error:", err);
      }
    };

    fetchData();
  }, [unitId]);

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!unitId) return;

    setLoading(true);

    try {
      const res = await fetch(
        `/api/seller/${unitId}/settings/pos-pricing`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_tax_enabled: useTax,
            tax_rate: Number(taxRate),

            is_service_enabled: useService,
            service_rate: Number(serviceRate),

            is_discount_enabled: useDiscount,
            default_discount: Number(defaultDiscount),
          }),
        }
      );

      if (!res.ok) throw new Error("Gagal simpan");

      alert("Pengaturan berhasil disimpan ✅");
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="space-y-6 pb-24">

      {showHeader && (
        <PageHeader
          title="Pengaturan Harga & Transaksi"
          subtitle="Atur pajak, service, dan diskon pada sistem POS"
          icon={<Settings2 size={24} />}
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

      {/* PAJAK */}
      <GlassCard className="p-10 space-y-6">
        <SectionTitle title="Pajak (Tax)" />
        <div className="grid md:grid-cols-2 gap-6">
          <CheckboxFilterItem label="Aktifkan Pajak" checked={useTax} onChange={setUseTax} />
          <TextInput
            label="Tarif Pajak (%)"
            value={taxRate}
            onChange={(v) => setTaxRate(v as string)}
            disabled={!useTax}
            icon={<Percent size={16} />}
          />
        </div>
      </GlassCard>

      {/* SERVICE */}
      <GlassCard className="p-10 space-y-6">
        <SectionTitle title="Service Charge" />
        <div className="grid md:grid-cols-2 gap-6">
          <CheckboxFilterItem label="Aktifkan Service" checked={useService} onChange={setUseService} />
          <TextInput
            label="Tarif Service (%)"
            value={serviceRate}
            onChange={(v) => setServiceRate(v as string)}
            disabled={!useService}
            icon={<Percent size={16} />}
          />
        </div>
      </GlassCard>

      {/* DISCOUNT */}
      <GlassCard className="p-10 space-y-6">
        <SectionTitle title="Diskon" />
        <div className="grid md:grid-cols-2 gap-6">
          <CheckboxFilterItem label="Aktifkan Diskon" checked={useDiscount} onChange={setUseDiscount} />
          <TextInput
            label="Default Diskon (%)"
            value={defaultDiscount}
            onChange={(v) => setDefaultDiscount(v as string)}
            disabled={!useDiscount}
            icon={<Percent size={16} />}
          />
        </div>
      </GlassCard>

      {/* BUTTON */}
      <div className="flex justify-center pt-4">
        <ActionButton
          className="min-w-[240px]"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan Pengaturan"}
        </ActionButton>
      </div>

    </div>
  );
}