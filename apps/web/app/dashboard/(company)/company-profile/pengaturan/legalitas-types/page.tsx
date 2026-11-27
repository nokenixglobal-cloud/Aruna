//====================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\legalitas-types\page.tsx
//====================================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, FileText, Trash2 } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable from "@/shared/unit-features/penjualan/components/CartTable";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

// ==== TYPE ====
type LegalitasType = {
  id: string;
  name: string;
  code?: string;
  is_active?: boolean;
};

// ==== PAGE ====
export default function LegalitasTypesPage() {
  const router = useRouter();

  const [openForm, setOpenForm] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const [data, setData] = useState<LegalitasType[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");

  // ================= LOAD =================
  const loadData = async () => {
    const res = await fetch(`/api/company/legalitas-types`, {
      cache: "no-store",
      credentials: "include",
    });

    const result = await res.json();
    setData(Array.isArray(result) ? result : result?.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ================= SAVE =================
  const handleSimpan = async () => {
    if (!name.trim()) return;

    const res = await fetch(`/api/company/legalitas-types`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, code }),
    });

    if (!res.ok) return;

    await loadData();
    setName("");
    setCode("");
    setOpenForm(false);
  };

  // ================= DELETE =================
  const handleDelete = async () => {
    if (!deleteId || !passwordInput.trim()) return;

    const res = await fetch(
      `/api/company/legalitas-types/${deleteId}/delete`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      }
    );

    if (!res.ok) return;

    await loadData();
    setDeleteId(null);
    setPasswordInput("");
    setOpenModal(false);
  };

  // ================= TABLE =================
  const columns = [
    { key: "no", label: "No" },
    { key: "name", label: "Nama Legalitas" },
    { key: "code", label: "Kode" },
    { key: "aksi", label: "Aksi" },
  ];

  const dataWithActions = data.map((item, index) => ({
    no: index + 1,
    ...item,
    aksi: (
      <div className="flex gap-2">
        <ActionButton
          variant="destructive"
          icon={Trash2}
          className="!px-2"
          onClick={() => {
            setDeleteId(item.id);
            setOpenModal(true);
          }}
        />
      </div>
    ),
  }));

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Legalitas Types"
        subtitle="Master jenis dokumen legal perusahaan"
        icon={<FileText size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton
          variant="secondary"
          className="min-w-[160px] justify-center"
          onClick={() => setOpenForm(true)}
        >
          + Legalitas Type
        </ActionButton>
      )}

      {openForm && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-6">

          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Nama Legalitas"
              value={name}
              onChange={(v) => setName(v as string)}
            />

            <TextInput
              label="Kode"
              placeholder="contoh: NIB, NPWP"
              value={code}
              onChange={(v) => setCode(v as string)}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <ActionButton
              variant="secondary"
              className="w-40 justify-center"
              onClick={() => setOpenForm(false)}
            >
              Tutup
            </ActionButton>

            <ActionButton
              variant="secondary"
              className="w-48 justify-center"
              onClick={handleSimpan}
            >
              Simpan
            </ActionButton>
          </div>
        </div>
      )}

      <CartTable
        columns={columns}
        data={dataWithActions}
        striped
        hoverable
      />

      {/* ================= MODAL ================= */}
      <BaseModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setDeleteId(null);
          setPasswordInput("");
        }}
        title="Konfirmasi Hapus Legalitas Type"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Masukkan password <strong>owner</strong> untuk menghapus data ini.
          </p>

          <TextInput
            type="password"
            label="Password Owner"
            value={passwordInput}
            onChange={(v) => setPasswordInput(v as string)}
          />

          <div className="flex justify-end gap-2">
            <ActionButton
              variant="outline"
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              disabled={!passwordInput.trim()}
              onClick={handleDelete}
            >
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>

    </div>
  );
}