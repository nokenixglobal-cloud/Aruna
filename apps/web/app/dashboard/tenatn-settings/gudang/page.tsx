//=========================================================
// D:\aruna\apps\web\app\dashboard\settings\gudang\page.tsx
//=========================================================

"use client";

import { useState } from "react";
import { Warehouse, ArrowLeft, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */
type Gudang = {
  id: string;
  nama: string;
  alamat: string;
};

export default function GudangPage() {
  const [gudangList, setGudangList] = useState<Gudang[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [namaGudang, setNamaGudang] = useState("");
  const [alamatGudang, setAlamatGudang] = useState("");
  const router = useRouter();

  const handleTambahGudang = () => {
    if (!namaGudang) return;

    const newGudang: Gudang = {
      id: crypto.randomUUID(),
      nama: namaGudang,
      alamat: alamatGudang,
    };

    setGudangList((prev) => [...prev, newGudang]);
    setNamaGudang("");
    setAlamatGudang("");
    setOpenForm(false);
  };

  return (
    <div className="space-y-6 pb-24">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pengaturan Gudang"
        subtitle="Kelola lokasi penyimpanan stok & distribusi produk"
        icon={<Warehouse size={28} />}
        actions={
          <ActionButton variant="outline" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {/* ================= CARD 1 — DISPLAY DATA ================= */}
      <GlassCard className="p-10 rounded-3xl space-y-6">

        <SectionTitle title="Daftar Gudang" />

        {gudangList.length === 0 ? (
          <EmptyState title="Belum ada gudang terdaftar" />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {gudangList.map((g) => (
              <GlassCard key={g.id} className="p-6 space-y-2">
                <div className="font-semibold text-primary">{g.nama}</div>
                <div className="text-sm text-muted-foreground">
                  {g.alamat || "Alamat belum diisi"}
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* Tombol aksi konten */}
        {!openForm && (
          <div className="flex justify-center pt-4">
            <ActionButton variant="outline" onClick={() => setOpenForm(true)}>
              <Plus size={16} className="mr-2" />
              Tambah Gudang
            </ActionButton>
          </div>
        )}

      </GlassCard>

      {/* ================= CARD 2 — FORM INPUT ================= */}
      {openForm && (
        <GlassCard className="p-10 rounded-3xl space-y-8">

          <SectionTitle title="Tambah Gudang" />

          <div className="grid md:grid-cols-2 gap-6">
            <TextInput
              label="Nama Gudang"
              value={namaGudang}
              onChange={(v) => setNamaGudang(v as string)}
              placeholder="Contoh: Gudang Utama Sorong"
            />

            <TextInput
              label="Alamat Gudang"
              value={alamatGudang}
              onChange={(v) => setAlamatGudang(v as string)}
              placeholder="Lokasi gudang"
            />
          </div>

          <div className="flex justify-end gap-3">
            <ActionButton variant="ghost" onClick={() => setOpenForm(false)}>
              Batal
            </ActionButton>
            <ActionButton onClick={handleTambahGudang}>
              Simpan Gudang
            </ActionButton>
          </div>

        </GlassCard>
      )}

    </div>
  );
}
