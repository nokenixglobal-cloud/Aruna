//================================================================
// D:\aruna\apps\web\app\admin\marketplace\product-units\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, Pencil, Power, ChevronDown, ChevronRight, Ruler } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ProductUnit = {
  id: string;
  name: string;
  symbol?: string;
  description?: string;
  is_active?: boolean;
};

export default function ProductUnitsPage() {
  const router = useRouter();
  const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");
  const [data, setData] = useState<ProductUnit[]>([]);
  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [simbol, setSimbol] = useState("");
  const [description, setDescription] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);
  const loadData = async () => {
    const res = await fetch(`${API}/api/marketplace/product-units`, {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return;

    const result = await res.json();

    const mapped = (result?.data || result || []).map((item: any) => ({
      ...item,
      code: item.code,
      name: item.name,
      symbol: item.symbol,
    }));

    setData(mapped);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    if (!nama) return;

    const url = editId
      ? `${API}/api/marketplace/product-units/${editId}`
      : `${API}/api/marketplace/product-units`;

    await fetch(url, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nama, symbol: simbol, description }),
    });

    await loadData();

    setNama("");
    setSimbol("");
    setDescription("");
    setEditId(null);
    setOpenForm(false);
  };

  const handleConfirm = async () => {
    if (!deleteId) return;

    if (actionType === "delete") {
      await fetch(`${API}/api/marketplace/product-units/${deleteId}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
    }

    if (actionType === "toggle") {
      await fetch(`${API}/api/marketplace/product-units/${deleteId}/toggle`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
    }

    await loadData();
    setOpenModal(false);
    setPasswordInput("");
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Satuan Produk"
        subtitle="Master Marketplace (Unified Style)"
        icon={<Ruler size={24} />}
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Satuan
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid grid-cols-7 gap-4">
            <div className="col-span-1">
              <TextInput label="Simbol" value={simbol} onChange={v => setSimbol(String(v))} />
            </div>

            <div className="col-span-2">
              <TextInput label="Nama" value={nama} onChange={v => setNama(String(v))} />
            </div>

            <div className="col-span-4">
              <TextInput label="Keterangan" value={description} onChange={v => setDescription(String(v))} />
            </div>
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
          <span className="font-semibold">Daftar Satuan</span>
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

                            setNama(item.name);
                            setSimbol(item.symbol || "");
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

                    <div className="flex items-center text-sm flex-wrap">
                      <span className="font-semibold">{item.name}</span>

                      <span className="mx-3 opacity-40">||</span>
                      <span>Simbol: {item.symbol || "-"}</span>

                      {item.description && (
                        <>
                          <span className="mx-3 opacity-40">||</span>
                          <span className="opacity-60">{item.description}</span>
                        </>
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
        <TextInput type="password" label="Password" value={passwordInput} onChange={v => setPasswordInput(String(v))} />
        <div className="flex justify-end gap-2 mt-4">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>Batal</ActionButton>
          <ActionButton onClick={handleConfirm}>Konfirmasi</ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}
