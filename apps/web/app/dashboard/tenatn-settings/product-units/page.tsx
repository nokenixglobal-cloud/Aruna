//=================================================================
/// D:\aruna\apps\web\app\dashboard\settings\product-units\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Trash2, Ruler } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import CartTable from "@/components/ui/tables/CartTable";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ProductUnit = {
  id: string;
  code: string;
  name: string;
  symbol?: string;
  description?: string;
  is_active?: boolean;
  scope: "system" | "tenant";
};

export default function ProductUnitsPage() {
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;
  const router = useRouter();

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= UI STATE ================= */
  const [openForm, setOpenForm] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  /* ================= FORM ================= */
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");

  /* ================= DATA ================= */
  const [data, setData] = useState<ProductUnit[]>([]);

  /* ================= ACTION ================= */
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");

  /* ================= LOAD ================= */
  const loadData = async () => {
    const res = await fetch(`${API}/tenant/${tenantId}/product-units`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return;
    const result = await res.json();
    setData(result.data ?? result ?? []);
  };

  useEffect(() => {
    if (!tenantId) return;
    loadData();
  }, [tenantId]);

  /* ================= TOGGLE ================= */
  const handleToggleSystemUnit = async (unitId: string, isActive: boolean) => {
    if (!tenantId) return;
    await fetch(`${API}/tenant/${tenantId}/product-units/system/${unitId}/toggle`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    loadData();
  };

  const handleToggleTenantUnit = async (unitId: string, isActive: boolean) => {
    if (!tenantId) return;
    await fetch(`${API}/tenant/${tenantId}/product-units/${unitId}/toggle`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    loadData();
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!code || !name) return;

    const url = editId
      ? `${API}/tenant/${tenantId}/product-units/${editId}`
      : `${API}/tenant/${tenantId}/product-units`;

    const res = await fetch(url, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, name, symbol, description }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Gagal menyimpan satuan");
      return;
    }

    await loadData();
    setCode("");
    setName("");
    setSymbol("");
    setDescription("");
    setEditId(null);
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!deleteId) return;

    const res = await fetch(`${API}/tenant/${tenantId}/product-units/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passwordInput }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Gagal menghapus satuan");
      return;
    }

    await loadData();
    setDeleteId(null);
    setPasswordInput("");
    setOpenModal(false);
  };

  /* ================= TABLE ================= */
  const columns = [
    { key: "no", label: "No" },
    { key: "code", label: "Kode" },
    { key: "name", label: "Nama Satuan" },
    { key: "symbol", label: "Simbol" },
    { key: "description", label: "Keterangan" },
    { key: "aksi", label: "Aksi" },
  ];

  const dataWithActions = data.map((item, i) => ({
    no: i + 1,
    code: item.code,
    name: item.name,
    symbol: item.symbol || "-",
    description: item.description || "-",
    aksi: (
      <div className="flex items-center gap-2">
        {item.scope === "system" && (
          <CheckboxFilterItem
            label=""
            checked={item.is_active ?? true}
            onChange={(val) => handleToggleSystemUnit(item.id, val)}
          />
        )}

        {item.scope === "tenant" && (
          <>
            <CheckboxFilterItem
              label=""
              checked={item.is_active ?? true}
              onChange={(val) => handleToggleTenantUnit(item.id, val)}
            />
            <ActionButton
              variant="outline"
              icon={Pencil}
              className="!px-2"
              onClick={() => {
                setEditId(item.id);
                setCode(item.code);
                setName(item.name);
                setSymbol(item.symbol || "");
                setDescription(item.description || "");
                setOpenForm(true);
              }}
            />
            <ActionButton
              variant="destructive"
              icon={Trash2}
              className="!px-2"
              onClick={() => {
                setDeleteId(item.id);
                setOpenModal(true);
              }}
            />
          </>
        )}
      </div>
    ),
  }));

  const activeUnits = data.filter((u) => u.is_active);

  /* ================= RENDER ================= */
  return (
    <div className="w-full px-6 pb-24 space-y-8">

      <PageHeader
        title="Satuan Produk"
        subtitle="Kelola satuan produk untuk toko Anda"
        icon={<Ruler size={28} />}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {/* ================= CARD 1 — DISPLAY SATUAN AKTIF ================= */}
      <GlassCard className="p-10 rounded-3xl space-y-6">

        <SectionTitle title="Satuan Produk Aktif" />

        {activeUnits.length === 0 ? (
          <EmptyState title="Belum ada satuan aktif" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-10 gap-y-4">
            {activeUnits.map((u) => (
              <div key={u.id} className="text-left space-y-1">
                <div className="font-semibold text-primary">{u.name}</div>
                <div className="text-sm text-muted-foreground">
                  Kode: {u.code}
                  {u.symbol && ` • Simbol: ${u.symbol}`}
                </div>
                {u.description && (
                  <div className="text-xs text-muted-foreground">
                    {u.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </GlassCard>


      {/* CARD 2 */}
      <GlassCard className="p-6 space-y-6">
        <h3 className="text-lg font-semibold">Master Satuan</h3>
        <CartTable columns={columns} data={dataWithActions} striped hoverable />

        {!openForm && (
          <div className="flex justify-center pt-4">
            <ActionButton variant="outline" onClick={() => setOpenForm(true)}>
              + Tambah Satuan
            </ActionButton>
          </div>
        )}
      </GlassCard>

      {/* CARD 3 */}
      {openForm && (
        <GlassCard className="p-6 space-y-6">
          <h3 className="text-lg font-semibold">Tambah / Edit Satuan</h3>

          <div className="grid md:grid-cols-3 gap-4">
            <TextInput
              label="Kode"
              value={code}
              placeholder="Contoh: KG"
              onChange={v => setCode(v as string)}
            />
            <TextInput
              label="Nama"
              value={name}
              placeholder="Contoh: Kilogram"
              onChange={v => setName(v as string)}
            />
            <TextInput
              label="Simbol"
              value={symbol}
              placeholder="Contoh: kg"
              onChange={v => setSymbol(v as string)}
            />
          </div>

          <TextInput
            label="Keterangan"
            value={description}
            placeholder="Opsional — penjelasan tambahan satuan"
            onChange={v => setDescription(v as string)}
          />
          <div className="flex justify-end gap-2">
            <ActionButton variant="outline" onClick={() => setOpenForm(false)}>
              Batal
            </ActionButton>
            <ActionButton onClick={handleSave}>
              Simpan Satuan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* MODAL */}
      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Hapus">
        <TextInput
          type="password"
          label="Password Anda"
          value={passwordInput}
          onChange={v => setPasswordInput(v as string)}
        />
        <div className="flex justify-end gap-2 mt-4">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>Batal</ActionButton>
          <ActionButton variant="destructive" onClick={handleDelete}>Hapus</ActionButton>
        </div>
      </BaseModal>

    </div>
  );
}
