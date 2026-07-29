//================================================================================
// D:\aruna\apps\web\components\company\units\setting\BankAccountsManagerSection.tsx
//================================================================================

"use client";

import { useState } from "react";
import { Landmark, ArrowLeft, CreditCard, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

/* ================= TYPES ================= */
type StatusAkun = "Aktif" | "Nonaktif";

type AkunBank = {
  id: string;
  kodeAkun: string;
  namaBank: string;
  noRekening: string;
  atasNama: string;
  status: StatusAkun;
  isDefault: boolean;
};

interface Props {
  showHeader?: boolean;
}

export default function BankAccountsManagerSection({ showHeader = true }: Props) {
  const router = useRouter();

  const [akunList, setAkunList] = useState<AkunBank[]>([]);
  const [editing, setEditing] = useState(false);

  const [kodeAkun, setKodeAkun] = useState("");
  const [namaBank, setNamaBank] = useState("");
  const [noRekening, setNoRekening] = useState("");
  const [atasNama, setAtasNama] = useState("");
  const [status, setStatus] = useState<StatusAkun>("Aktif");

  const maskRekening = (rek: string) =>
    rek.length > 4 ? "****" + rek.slice(-4) : rek;

  const resetForm = () => {
    setKodeAkun("");
    setNamaBank("");
    setNoRekening("");
    setAtasNama("");
    setStatus("Aktif");
  };

  const handleTambahAkun = () => {
    if (!kodeAkun || !namaBank || !noRekening || !atasNama) return;

    const newAkun: AkunBank = {
      id: crypto.randomUUID(),
      kodeAkun,
      namaBank,
      noRekening,
      atasNama,
      status,
      isDefault: akunList.length === 0,
    };

    setAkunList((prev) =>
      newAkun.isDefault
        ? [newAkun, ...prev.map((a) => ({ ...a, isDefault: false }))]
        : [...prev, newAkun]
    );

    resetForm();
    setEditing(false);
  };

  return (
    <div className="space-y-6 pb-24">

      {showHeader && (
        <PageHeader
          title="Akun Bank"
          subtitle="Sumber rekening resmi untuk transaksi sistem"
          icon={<Landmark size={28} />}
          gradient
          className="mt-3"          
          actions={
            <ActionButton variant="outline" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
              Kembali
            </ActionButton>
          }
        />
      )}

      <GlassCard className="p-10 rounded-3xl space-y-6">
        <SectionTitle title="Daftar Rekening" />

        {akunList.length === 0 ? (
          <EmptyState title="Belum ada akun bank terdaftar" />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {akunList.map((a) => (
              <GlassCard key={a.id} className="p-6 space-y-2 relative">
                {a.isDefault && (
                  <div className="absolute top-3 right-3 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    Default
                  </div>
                )}
                <div className="font-semibold text-primary flex items-center gap-2">
                  <CreditCard size={16} /> {a.namaBank}
                </div>
                <div className="text-sm text-muted-foreground">
                  No. Rek: {maskRekening(a.noRekening)}
                </div>
                <div className="text-sm text-muted-foreground">a.n. {a.atasNama}</div>
                <div className="text-xs pt-2">
                  Status:{" "}
                  <span className={a.status === "Aktif" ? "text-green-600" : "text-red-500"}>
                    {a.status}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {!editing && (
          <div className="flex justify-center pt-4">
            <ActionButton variant="outline" onClick={() => setEditing(true)}>
              <Plus size={16} className="mr-2" />
              Tambah Rekening Bank
            </ActionButton>
          </div>
        )}
      </GlassCard>

      {editing && (
        <GlassCard className="p-10 rounded-3xl space-y-8">
          <SectionTitle title="Tambah Rekening Bank" />

          <div className="grid md:grid-cols-4 gap-6">
            <TextInput label="Kode Akun" value={kodeAkun} onChange={(v) => setKodeAkun(v as string)} />
            <TextInput label="Nama Bank" value={namaBank} onChange={(v) => setNamaBank(v as string)} />
            <TextInput label="No. Rekening" value={noRekening} onChange={(v) => setNoRekening(v as string)} />
            <TextInput label="Atas Nama" value={atasNama} onChange={(v) => setAtasNama(v as string)} />
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Status</div>
            <div className="flex gap-6">
              <CheckboxFilterItem label="Aktif" checked={status === "Aktif"} onChange={() => setStatus("Aktif")} />
              <CheckboxFilterItem label="Nonaktif" checked={status === "Nonaktif"} onChange={() => setStatus("Nonaktif")} />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <ActionButton variant="ghost" onClick={() => { resetForm(); setEditing(false); }}>
              Batal
            </ActionButton>
            <ActionButton onClick={handleTambahAkun}>
              Simpan Rekening
            </ActionButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
