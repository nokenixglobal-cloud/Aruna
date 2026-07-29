//============================================================
// D:\aruna\apps\web\app\admin\settings\company-types\page.tsx
//============================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, Pencil, Power, ChevronDown, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type CompanyType = {
  id: string;
  kode: string;
  nama: string;
  description?: string | null;
  is_active: boolean;
};

export default function CompanyTypesPage() {
  const router = useRouter();

  const [data, setData] = useState<CompanyType[]>([]);

  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [description, setDescription] = useState("");

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);

  const loadData = async () => {
    const res = await fetch("/api/system/settings/company-types", {
      cache: "no-store",
      credentials: "include",
    });

    if (!res.ok) return;

    const result = await res.json();
    setData(result || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!kode || !nama) return;

    const url = editId
      ? `/api/system/settings/company-types/${editId}`
      : `/api/system/settings/company-types`;

    await fetch(url, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, nama, description }),
    });

    await loadData();

    setKode("");
    setNama("");
    setDescription("");
    setEditId(null);
    setOpenForm(false);
  };

  const handleConfirm = async () => {
    if (!deleteId) return;

    if (actionType === "delete") {
      await fetch(`/api/system/settings/company-types/${deleteId}`, {
        method: "POST",
        credentials: "include",
      });
    }

    if (actionType === "toggle") {
      await fetch(`/api/system/settings/company-types/${deleteId}/toggle`, {
        method: "PATCH",
        credentials: "include",
      });
    }

    await loadData();
    setOpenModal(false);
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Bentuk Badan Usaha"
        subtitle="System Settings (Unified Style)"
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Data
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <TextInput label="Kode" value={kode} onChange={v => setKode(String(v))} />
            <TextInput label="Nama" value={nama} onChange={v => setNama(String(v))} />
            <TextInput label="Keterangan" value={description} onChange={v => setDescription(String(v))} />
          </div>

          <div className="flex gap-2">
            <ActionButton variant="outline" onClick={() => setOpenForm(false)}>Batal</ActionButton>
            <ActionButton onClick={handleSave}>Simpan</ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar Bentuk Usaha</span>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {data.map((item, i) => (
              <GlassCard key={item.id} className="px-4 py-3 text-sm">
                <div className="flex justify-between items-center">

                  <div className="flex items-center gap-3">
                    <span className="opacity-50">{i + 1}.</span>

                    <RowActionMenu
                      actions={[
                        {
                          label: item.is_active ? "Nonaktifkan" : "Aktifkan",
                          icon: <Power size={16} />,
                          onClick: () => {
                            setActionType("toggle");
                            setDeleteId(item.id);
                            setOpenModal(true);
                          }
                        },
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditId(item.id);
                            setKode(item.kode);
                            setNama(item.nama);
                            setDescription(item.description || "");
                            setOpenForm(true);
                          }
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setActionType("delete");
                            setDeleteId(item.id);
                            setOpenModal(true);
                          }
                        }
                      ]}
                    />

                    <div>
                      <div className="font-semibold">{item.nama}</div>
                      <div className="text-xs opacity-60">Kode: {item.kode}</div>
                      {item.description && (
                        <div className="text-xs opacity-50">{item.description}</div>
                      )}
                    </div>
                  </div>

                  <StatusPill active={item.is_active} />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </GlassCard>

      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi">
        <div className="flex justify-end gap-2">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>Batal</ActionButton>
          <ActionButton onClick={handleConfirm}>Konfirmasi</ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}
