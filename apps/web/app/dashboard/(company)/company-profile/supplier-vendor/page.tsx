//=========================================================================
// apps\web\app\dashboard\(company)\company-profile\supplier-vendor\page.tsx
//=========================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Truck,
  ArrowLeft,
  Trash2,
  Pencil,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type Supplier = {
  supplier_uuid: string;
  name: string;
  phone?: string;
  address?: string;
  type?: string;
  is_active?: boolean;
};

export default function CompanySupplierVendorPage() {
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [data, setData] = useState<Supplier[]>([]);
  const [openList, setOpenList] = useState(true);
  const [openForm, setOpenForm] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState("supplier");
  const [isActive, setIsActive] = useState(true);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);

  /* ================= LOAD PROFILE ================= */
  useEffect(() => {
    const loadProfile = async () => {
      const res = await fetch(`${API}/auth/user/me`, {
        credentials: "include",
      });

      if (!res.ok) return;

      const profile = await res.json();

      const id =
        profile?.user?.company?.id ??
        profile?.user?.company_id ??
        null;

      setCompanyId(id);
    };

    loadProfile();
  }, []);

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    const res = await fetch(`${API}/companies/suppliers`, {
      credentials: "include",
    });
    if (!res.ok) return;

    const json = await res.json();
    const list = Array.isArray(json) ? json : json.data || [];

    setData(list);
  };

  useEffect(() => {
    if (companyId) loadData();
  }, [companyId]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!name) return;

    const payload: any = {
      name,
      phone,
      address,
      type,
      is_active: isActive,
    };

    if (editId) payload.supplier_uuid = editId;

    await fetch(`${API}/companies/suppliers`, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    await loadData();
    resetForm();
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    if (!deleteId) return;

    await fetch(`${API}/companies/suppliers/${deleteId}`, {
      method: "DELETE",
      credentials: "include",
    });

    setOpenModal(false);
    setDeleteId(null);
    await loadData();
  };

  /* ================= RESET ================= */
  const resetForm = () => {
    setName("");
    setPhone("");
    setAddress("");
    setType("supplier");
    setIsActive(true);
    setEditId(null);
    setOpenForm(false);
  };

  if (!companyId) return null;

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Supplier & Vendor"
        subtitle={`Company ID: ${companyId}`}
        icon={<Truck size={24} />}
        className="mt-3"				
        actions={
          <ActionButton
						className="w-40 justify-center" 					
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.push("/dashboard/company-profile")}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ADD BUTTON */}
      {!openForm && (
        <ActionButton onClick={() => setOpenForm(true)}>
          + Tambah Supplier
        </ActionButton>
      )}

      {/* FORM */}
      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-6">
            <TextInput label="Nama Supplier" value={name} onChange={v => setName(String(v))} />
            <TextInput label="No HP" value={phone} onChange={v => setPhone(String(v))} />
						<div>
							<SelectPremium
								label="Tipe"
								value={type}
								onChange={(v) => setType(String(v))}
								options={[
									{ label: "Supplier", value: "supplier" },
									{ label: "Vendor", value: "vendor" },
								]}
							/>
						</div>
          </div>
          <div className="grid md:grid-cols-1 gap-4">        
            <TextInput label="Alamat" value={address} onChange={v => setAddress(String(v))} />
					</div>  
          <div className="flex gap-2">
            <ActionButton 
							variant="secondary"
							className="w-40 justify-center" 
							onClick={resetForm}>
              Batal
            </ActionButton>
            <ActionButton 
							className="w-40 justify-center" 
							variant="primary"							
							onClick={handleSave}>
              {editId ? "Update" : "Simpan"}
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* LIST */}
      <GlassCard>
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => setOpenList(!openList)}>
            {openList ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <span className="font-semibold">Daftar Supplier</span>
        </div>

        {openList && (
          <div className="px-6 pb-4 space-y-2">
            {data.map((s, i) => (
              <GlassCard key={s.supplier_uuid} className="px-4 py-3 text-sm">
                <div className="flex justify-between items-center">

                  <div className="flex items-center gap-3">
                    <span className="opacity-50">{i + 1}.</span>

                    <RowActionMenu
                      actions={[
                        {
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onClick: () => {
                            setEditId(s.supplier_uuid);
                            setName(s.name);
                            setPhone(s.phone || "");
                            setAddress(s.address || "");
                            setType(s.type || "supplier");
                            setOpenForm(true);
                          },
                        },
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: () => {
                            setDeleteId(s.supplier_uuid);
                            setOpenModal(true);
                          },
                        },
                      ]}
                    />

                    <div>
                      <div className="font-semibold">
                        {s.name} <span className="text-xs opacity-50">({s.type})</span>
                      </div>
                      <div className="text-xs opacity-60">{s.phone}</div>
                      <div className="text-xs opacity-50">{s.address}</div>
                    </div>
                  </div>

                  <StatusPill active={s.is_active} />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </GlassCard>

      {/* MODAL DELETE */}
      <BaseModal open={openModal} onClose={() => setOpenModal(false)} title="Konfirmasi Hapus">
        <div className="flex justify-end gap-2">
          <ActionButton variant="outline" onClick={() => setOpenModal(false)}>
            Batal
          </ActionButton>
          <ActionButton variant="danger" onClick={handleDelete}>
            Hapus
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}