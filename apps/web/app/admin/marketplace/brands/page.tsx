//===============================================
// apps\web\app\admin\marketplace\brands\page.tsx
//===============================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, Pencil, RefreshCcw, ChevronDown, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ProductBrand = {
  id: string;
  kode?: string;
  name: string;
  description?: string;
  logo_url?: string | null;
  is_active?: boolean;
};

type CurrentUser = {
  role: "super_admin" | "unit" | "tenant";
  unit_uuid?: string;
};

export default function ProductBrandsPage() {
  const router = useRouter();
  const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");

  const [data, setData] = useState<ProductBrand[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [description, setDescription] = useState("");
  const [password, setPassword] = useState(""); 

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [actionType, setActionType] = useState<"delete" | "toggle" | null>(null);

  // ================= LOAD DATA =================
  const loadData = async () => {
    const res = await fetch(`${API}/api/marketplace/brands`, {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return;

    const result = await res.json();

    const mapped = (result?.data || result || []).map((item: any) => ({
      ...item,
      kode: item.kode,
      name: item.name,
    }));

    setData(mapped);
  };

  // ================= LOAD USER =================
  const loadUser = async () => {
    const res = await fetch(`${API}/auth/me`, { credentials: "include" });
    if (!res.ok) return;
    const json = await res.json();
    setCurrentUser(json.data);
  };

  useEffect(() => {
    loadUser();
    loadData();
  }, []);

  // ================= SAVE =================
  const handleSave = async () => {
    if (!nama) return;

    const url = editId
      ? `${API}/api/marketplace/brands/${editId}`
      : `${API}/api/marketplace/brands`;

    await fetch(url, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, name: nama, description }),
    });

    await loadData();

    setKode("");
    setNama("");
    setDescription("");
    setEditId(null);
    setOpenForm(false);
  };

  // ================= CONFIRM =================
  const handleConfirm = async () => {
    if (!deleteId) return;
    if (!password) return;

    if (actionType === "delete") {
      await fetch(`${API}/api/marketplace/brands/${deleteId}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
    }

    if (actionType === "toggle") {
      await fetch(`${API}/api/marketplace/brands/${deleteId}/toggle`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
    }

    await loadData();
    setOpenModal(false);
    setPassword("");
  };

  // ================= RENDER =================
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Brand Produk"
        subtitle="Master Marketplace (Unified Style)"
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Brand
        </ActionButton>
      )}

      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid grid-cols-7 gap-4">
            <div className="col-span-1">
              <TextInput label="Kode" value={kode} onChange={v => setKode(String(v))} />
            </div>
            <div className="col-span-2">
              <TextInput label="Nama" value={nama} onChange={v => setNama(String(v))} />
            </div>
            <div className="col-span-4">
              <TextInput label="Keterangan" value={description} onChange={v => setDescription(String(v))} />
            </div>
          </div>
          <div className="flex gap-2">
            <ActionButton 
              variant="outline" 
              onClick={() => setOpenForm(false)}>
                Batal
            </ActionButton>
            <ActionButton 
              onClick={handleSave}>{editId ? "Update" : "Simpan"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar Brand</span>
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
                          label: "Toggle",
                          icon: <RefreshCcw size={16} />,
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
                            setKode(item.kode || "");
                            setNama(item.name);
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

                    <div className="flex items-center gap-3">
                      {item.logo_url && (
                        <img src={item.logo_url} className="h-8 w-12 object-contain bg-white rounded" />
                      )}
                        <div className="flex items-center text-sm flex-wrap">
                          <span className="font-semibold">{item.name}</span>
                          <span className="mx-3 opacity-40">||</span>
                          <span>Kode: {item.kode || "-"}</span>
                          {item.description && (
                            <>
                              <span className="mx-3 opacity-40">||</span>
                              <span className="opacity-60">{item.description}</span>
                            </>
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

      <BaseModal 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        title="Konfirmasi"
      >
        <div className="flex flex-col gap-3">

          {/* 🔹 Input password WAJIB tampil */}
          <TextInput
            label="Password"
            type="password"
            value={password}
            onChange={v => setPassword(String(v))}
            placeholder="Masukkan password..."
          />

          {/* 🔹 Action */}
          <div className="flex justify-end gap-2 mt-2">
            <ActionButton 
              variant="outline" 
              onClick={() => setOpenModal(false)}
            >
              Batal
            </ActionButton>

            <ActionButton onClick={handleConfirm}>
              Konfirmasi
            </ActionButton>
          </div>

        </div>
      </BaseModal>

    </div>
  );
}