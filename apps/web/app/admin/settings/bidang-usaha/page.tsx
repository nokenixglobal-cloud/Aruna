//===========================================================
// D:\aruna\apps\web\app\admin\settings\bidang-usaha\page.tsx
//===========================================================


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
type BidangUsaha = {
  sector_uuid: string;
  kode: string;
  nama: string;
  description?: string;
  icon?: string | null;
  is_active?: boolean;
};

export default function BidangUsahaPage() {
  const router = useRouter();

  const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");

  const [data, setData] = useState<BidangUsaha[]>([]);

  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<string | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [uploadingIcon, setUploadingIcon] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);

  const loadData = async () => {
    const res = await fetch(`/api/system/settings/business-fields`, {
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

    await fetch(`${API}/api/system/settings/business-fields`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, nama, description, icon }),
    });

    await loadData();

    setKode("");
    setNama("");
    setDescription("");
    setIcon(null);
    setIconPreview(null);
    setEditId(null);
    setOpenForm(false);
  };

  const handleConfirm = async () => {
    if (!deleteId) return;

    if (actionType === "delete") {
      await fetch(`${API}/api/system/settings/business-fields/${deleteId}`, {
        method: "DELETE",
        credentials: "include",
      });
    }

    if (actionType === "toggle") {
      await fetch(`${API}/api/system/settings/business-fields/${deleteId}/toggle`, {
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
        title="Bidang Usaha"
        subtitle="System Settings (Unified Style - Dewa Mode)"
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Bidang Usaha
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">

          <div className="grid md:grid-cols-3 gap-4">
            <TextInput label="Kode" value={kode} onChange={v => setKode(String(v))} />
            <TextInput label="Nama" value={nama} onChange={v => setNama(String(v))} />

            <div className="space-y-2">
              <label className="text-sm font-medium">Icon</label>
              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  setUploadingIcon(true);
                  setIconPreview(URL.createObjectURL(file));

                  const fd = new FormData();
                  fd.append("file", file);

                  const res = await fetch(`${API}/upload/business-field`, {
                    method: "POST",
                    body: fd,
                    credentials: "include",
                  });

                  const uploaded = await res.json();
                  const baseUrl = API.replace("/api", "");

                  const url = uploaded?.url ?? (uploaded?.path ? `${baseUrl}${uploaded.path}` : null);

                  setIcon(url);
                  setUploadingIcon(false);
                }}
              />

              {iconPreview && (
                <div className="h-20 w-20 relative rounded-md border bg-white flex items-center justify-center overflow-hidden">
                  <img src={iconPreview} className="max-h-full max-w-full object-contain" />
                  <button
                    onClick={() => { setIcon(null); setIconPreview(null); }}
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 text-white text-xs"
                  >×</button>
                </div>
              )}
            </div>
          </div>

          <TextInput label="Keterangan" value={description} onChange={v => setDescription(String(v))} />

          <div className="flex gap-2">
            <ActionButton variant="outline" onClick={() => setOpenForm(false)}>Batal</ActionButton>
            <ActionButton onClick={handleSave} disabled={uploadingIcon}>Simpan</ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar Bidang Usaha</span>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {data.map((item, i) => (
              <GlassCard key={item.sector_uuid} className="px-4 py-3 text-sm">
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
                            setDeleteId(item.sector_uuid);
                            setOpenModal(true);
                          }
                        },
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditId(item.sector_uuid);
                            setKode(item.kode);
                            setNama(item.nama);
                            setDescription(item.description || "");
                            setIcon(item.icon || null);
                            setIconPreview(item.icon || null);
                            setOpenForm(true);
                          }
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setActionType("delete");
                            setDeleteId(item.sector_uuid);
                            setOpenModal(true);
                          }
                        }
                      ]}
                    />

                    <div className="flex items-center gap-3">
                      {item.icon && (
                        <img src={item.icon} className="h-8 w-10 object-contain bg-white rounded" />
                      )}

                      <div>
                        <div className="font-semibold">{item.nama}</div>
                        <div className="text-xs opacity-60">Kode: {item.kode}</div>
                        {item.description && (
                          <div className="text-xs opacity-50">{item.description}</div>
                        )}
                      </div>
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
