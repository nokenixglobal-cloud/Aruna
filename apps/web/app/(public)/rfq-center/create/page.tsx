//==========================================================
// D:\aruna\apps\web\app\(public)\rfq-center\create\page.tsx
//==========================================================

"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";

// RFQ Components
import RFQBasicInfoCard from "@/components/public/rfq-center/RFQBasicInfoCard";
import RFQLocationCard from "@/components/public/rfq-center/RFQLocationCard";
import RFQItemBarangForm from "@/components/public/rfq-center/RFQItemBarangForm";
import RFQItemJasaForm from "@/components/public/rfq-center/RFQItemJasaForm";
import RFQScheduleCard from "@/components/public/rfq-center/RFQScheduleCard";
import RFQSupplierInviteCard from "@/components/public/rfq-center/RFQSupplierInviteCard";
import RFQCommercialCard from "@/components/public/rfq-center/RFQCommercialCard";

export default function CreateRFQPage() {
  const router = useRouter();

  const [rfqType, setRfqType] = useState<"terbuka" | "tertutup" | null>(null);
  const [procurementType, setProcurementType] = useState<"barang" | "jasa" | "both" | null>(null);

  const [barangItems, setBarangItems] = useState([{ id: Date.now() }]);
  const [jasaItems, setJasaItems] = useState([{ id: Date.now() }]);
  const [invitedSuppliers, setInvitedSuppliers] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  const selectType = (type: "terbuka" | "tertutup") =>
    setRfqType(prev => (prev === type ? null : type));

  const saveRFQ = async () => {
    setSaving(true);

    // nanti payload dikumpulkan dari semua state di sini
    // const payload = { ... }

    setTimeout(() => {
      setSaving(false);
      router.push("/rfq-center");
    }, 1200);
  };

  return (
    <div className="space-y-10 pb-24">

      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center">
        <PageHeader
          title="Buat RFQ Baru"
          subtitle="Sistem Permintaan Penawaran Terintegrasi"
          className="!mb-0"
        />
        <QuickAction icon={ArrowLeft} label="Kembali" onClick={() => router.back()} />
      </div>

      {/* ================= TIPE RFQ ================= */}
      <GlassCard className="p-8">
        <FormSection title="Tipe RFQ">
          <div className="flex gap-10 items-center">
            <CheckboxFilterItem
              label="RFQ Terbuka"
              checked={rfqType === "terbuka"}
              onChange={() => selectType("terbuka")}
            />
            <CheckboxFilterItem
              label="RFQ Tertutup"
              checked={rfqType === "tertutup"}
              onChange={() => selectType("tertutup")}
            />
          </div>
        </FormSection>
      </GlassCard>

      {rfqType && (
        <>
          {/* ================= SUPPLIER (Tertutup) ================= */}
          {rfqType === "tertutup" && (
            <RFQSupplierInviteCard
              invitedSuppliers={invitedSuppliers}
              setInvitedSuppliers={setInvitedSuppliers}
            />
          )}

          {/* ================= INFORMASI DASAR ================= */}
          <RFQBasicInfoCard
            procurementType={procurementType}
            setProcurementType={setProcurementType}
          />

          {/* ================= ITEM BARANG ================= */}
          {(procurementType === "barang" || procurementType === "both") && (
            <RFQItemBarangForm items={barangItems} setItems={setBarangItems} />
          )}

          {/* ================= ITEM JASA ================= */}
          {(procurementType === "jasa" || procurementType === "both") && (
            <RFQItemJasaForm items={jasaItems} setItems={setJasaItems} />
          )}

          {/* ================= LOKASI ================= */}
          <RFQLocationCard />

          {/* ================= JADWAL ================= */}
          <RFQScheduleCard />

          {/* ================= KOMERSIAL ================= */}
          <RFQCommercialCard />

          {/* ================= ACTION ================= */}
          <div className="flex justify-end gap-3">
            <ActionButton variant="outline" onClick={() => setRfqType(null)}>
              Batal
            </ActionButton>
            <ActionButton variant="primary" loading={saving} onClick={saveRFQ}>
              Kirim RFQ
            </ActionButton>
          </div>
        </>
      )}
    </div>
  );
}
