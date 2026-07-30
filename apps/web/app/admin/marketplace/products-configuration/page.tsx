//==============================================================
// apps\web\app\admin\marketplace\products-configuration\page.tsx
//==============================================================

"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, Power, ChevronDown, ChevronRight, Tags, Pencil, LucideShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type Category = {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
  tenant_id?: string | null;
  unit_uuid?: string | null;  
};

type ProductType = {
  id: string;
  code: string;
  name: string;
  description?: string;
  product_category_id: string;
  is_active?: boolean;
  tenant_id?: string | null;
  unit_uuid?: string | null;  
};

export default function CategoriesPage() {
  const router = useRouter();

  const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");

  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);

  const [openKategori, setOpenKategori] = useState<string | null>(null);

  const [openFormKategori, setOpenFormKategori] = useState(false);
  const [openFormJenis, setOpenFormJenis] = useState<string | null>(null);

  const [editKategori, setEditKategori] = useState<string | null>(null);
  const [editJenis, setEditJenis] = useState<string | null>(null);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [ket, setKet] = useState("");

  const [kodeJenis, setKodeJenis] = useState("");
  const [namaJenis, setNamaJenis] = useState("");
  const [ketJenis, setKetJenis] = useState("");

  const [modalType, setModalType] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");

  const getOwnership = (item: any) => {
    if (!item.tenant_id && !item.unit_uuid) return { label: "System", color: "bg-green-500" };
    if (item.unit_uuid) return { label: "Unit", color: "bg-purple-500" };
    return { label: "Tenant", color: "bg-blue-500" };
  };
    
  const load = async () => {
    const [cRes, tRes] = await Promise.all([
      fetch(`${API}/api/marketplace/product-categories`, { credentials: "include" }),
      fetch(`${API}/api/marketplace/product-types`, { credentials: "include" }),
    ]);

    const cJson = await cRes.json();
    const tJson = await tRes.json();

    setCategories(Array.isArray(cJson) ? cJson : cJson?.data || []);
    setTypes(Array.isArray(tJson) ? tJson : tJson?.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveKategori = async () => {
    if (!kode || !nama) return;

    const payload = {
      code: kode,
      name: nama,
      description: ket,
    };

    if (editKategori) {
      await fetch(`${API}/api/marketplace/product-categories/${editKategori}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API}/api/marketplace/product-categories`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    setKode("");
    setNama("");
    setKet("");
    setEditKategori(null);
    setOpenFormKategori(false);
    load();
  };

  const handleSaveJenis = async (categoryId: string) => {
    if (!namaJenis || !kodeJenis) return;

    const payload = {
      code: kodeJenis,
      name: namaJenis,
      description: ketJenis,
      product_category_id: categoryId,
      scope: "system",
    };

    if (editJenis) {
      await fetch(`${API}/api/marketplace/product-types/${editJenis}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API}/api/marketplace/product-types`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    setKodeJenis("");
    setNamaJenis("");
    setKetJenis("");
    setEditJenis(null);
    setOpenFormJenis(null);
    load();
  };

  const handleAction = async () => {
    if (!targetId || !modalType) return;

    let url = "";
    let method: "DELETE" | "PATCH" = "PATCH";
    let useBody = true;

    // ================= CATEGORY =================
    if (modalType === "delete-category") {
      url = `${API}/api/marketplace/product-categories/${targetId}`;
      method = "DELETE";
    }

    if (modalType === "toggle-category") {
      url = `${API}/api/marketplace/product-categories/${targetId}/toggle`;
      method = "PATCH";
    }

    // ================= TYPE =================
    if (modalType === "delete-type") {
      url = `${API}/api/marketplace/product-types/${targetId}`;
      method = "DELETE";
    }

    if (modalType === "toggle-type") {
      url = `${API}/api/marketplace/product-types/${targetId}/toggle`;
      method = "PATCH";
    }

    const options: RequestInit = {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passwordInput }),
    };

    await fetch(url, options);

    // reset state
    setPasswordInput("");
    setModalType(null);
    setTargetId(null);

    load();
  };

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Kategori & Jenis Produk"
        subtitle="Master Marketplace (Unified Style)"
        icon={<Tags size={24} />}
        actions={
          <ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {!openFormKategori && (
        <ActionButton onClick={() => setOpenFormKategori(true)}>
          + Tambah Kategori
        </ActionButton>
      )}

      {openFormKategori && (
        <GlassCard className="p-6 space-y-4">
          <div className="grid grid-cols-7 gap-3">
            <div className="col-span-1">
              <TextInput label="Kode" value={kode} onChange={v => setKode(String(v))} />
            </div>
            <div className="col-span-2">
              <TextInput label="Nama" value={nama} onChange={v => setNama(String(v))} />
            </div>
            <div className="col-span-4">
              <TextInput label="Keterangan" value={ket} onChange={v => setKet(String(v))} />
            </div>
          </div>

          <div className="flex gap-2">
            <ActionButton variant="outline" onClick={() => setOpenFormKategori(false)}>Batal</ActionButton>
            <ActionButton onClick={handleSaveKategori}>Simpan</ActionButton>
          </div>
        </GlassCard>
      )}

      <div className="space-y-4">
        {categories.map((cat, index) => (
          <GlassCard key={cat.id}>

            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-3">
                <button onClick={() => setOpenKategori(openKategori === cat.id ? null : cat.id)}>
                  {openKategori === cat.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>

                <span className="opacity-50">{index + 1}.</span>

                <RowActionMenu
                  actions={[
                    {
                      label: "Edit",
                      icon: <Pencil size={16} />,
                      onClick: () => {
                        setKode(cat.code);
                        setNama(cat.name);
                        setKet(cat.description || "");
                        setEditKategori(cat.id);
                        setOpenFormKategori(true);
                      },
                    },
                    {
                      label: "Aktif/Nonaktif",
                      icon: <Power size={16} />,
                      onClick: () => {
                        setModalType("toggle-category");
                        setTargetId(cat.id);
                      },
                    },
                    {
                      label: "Hapus",
                      icon: <Trash2 size={16} />,
                      danger: true,
                      onClick: () => {
                        setModalType("delete-category");
                        setTargetId(cat.id);
                      },
                    },
                  ]}
                />

                <div className="flex items-center gap-3">
                  <div className="flex items-center text-sm flex-wrap">
                    <span className="font-semibold">{cat.name}</span>
                    <span className="mx-3 opacity-40">||</span>
                    <span>Kode: {cat.code}</span>

                    {cat.description && (
                      <>
                        <span className="mx-3 opacity-40">||</span>
                        <span className="opacity-60">{cat.description}</span>
                      </>
                    )}
                    {(() => {
                      const o = getOwnership(cat);
                      return (
                        <span className={`ml-3 text-[10px] px-2 py-0.5 rounded-full text-white ${o.color}`}>
                          {o.label}
                        </span>
                      );
                    })()}
                  </div>
                  <StatusPill active={cat.is_active} />
                </div>
              </div>
              <ActionButton
                variant="secondary"
                icon={Plus}
                onClick={() => {
                  setOpenKategori(cat.id);
                  setOpenFormJenis(cat.id);
                }}
              >
                Tambah Jenis
              </ActionButton>
            </div>

            {openKategori === cat.id && (
              <div className="px-6 pb-4 space-y-2 ml-12 border-l border-white/10 pl-4">
                {types
                  .filter(t => t.product_category_id === cat.id)
                  .map((t, i) => (
                    <GlassCard key={t.id} className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-3">
                        <span className="opacity-50">{i + 1}.</span>

                        <RowActionMenu
                          actions={[
                            {
                              label: "Edit",
                              icon: <Pencil size={16} />,
                              onClick: () => {
                                setKodeJenis(t.code);
                                setNamaJenis(t.name);
                                setKetJenis(t.description || "");
                                setEditJenis(t.id);
                                setOpenFormJenis(cat.id);
                              },
                            },
                            {
                              label: "Aktif/Nonaktif",
                              icon: <Power size={16} />,
                              onClick: () => {
                                setModalType("toggle-type");
                                setTargetId(t.id);
                              },
                            },
                            {
                              label: "Hapus",
                              icon: <Trash2 size={16} />,
                              danger: true,
                              onClick: () => {
                                setModalType("delete-type");
                                setTargetId(t.id);
                              },
                            },
                          ]}
                        />

                        <div className="flex items-center gap-3">
                          <div className="flex items-center text-sm flex-wrap">
                            <span className="font-semibold">{t.name}</span>
                            <span className="mx-3 opacity-40">||</span>
                            <span>Kode: {t.code}</span>

                            {t.description && (
                              <>
                                <span className="mx-3 opacity-40">||</span>
                                <span className="opacity-60">{t.description}</span>
                              </>
                            )}
                            {(() => {
                              const o = getOwnership(t);
                              return (
                                <span className={`ml-3 text-[10px] px-2 py-0.5 rounded-full text-white ${o.color}`}>
                                  {o.label}
                                </span>
                              );
                            })()}
                          </div>
                          <StatusPill active={t.is_active} />
                        </div>

                        <StatusPill active={t.is_active} />
                      </div>
                    </GlassCard>
                  ))}
              </div>
            )}
            {openKategori === cat.id && openFormJenis === cat.id && (
              <GlassCard className="p-4 space-y-4">
                <div className="grid grid-cols-7 gap-3">
                  <div className="col-span-1">
                    <TextInput label="Kode" value={kodeJenis} onChange={v => setKodeJenis(String(v))} />
                  </div>
                  <div className="col-span-2">
                    <TextInput label="Nama Jenis" value={namaJenis} onChange={v => setNamaJenis(String(v))} />
                  </div>
                  <div className="col-span-4">
                    <TextInput label="Keterangan" value={ketJenis} onChange={v => setKetJenis(String(v))} />
                  </div>
                </div>

                <div className="flex gap-2">
                  <ActionButton variant="outline" onClick={() => setOpenFormJenis(null)}>Batal</ActionButton>
                  <ActionButton onClick={() => handleSaveJenis(cat.id)}>Simpan</ActionButton>
                </div>
              </GlassCard>
            )}
          </GlassCard>
        ))}
      </div>

      <BaseModal 
        open={!!modalType} 
        onClose={() => setModalType(null)} 
        title="Konfirmasi"
      >
        <div className="space-y-4">
          <TextInput 
            type="password" 
            label="Password" 
            value={passwordInput} 
            onChange={v => setPasswordInput(String(v))} 
          />

          {/* Footer Action */}
          <div className="flex justify-end">
            <ActionButton 
              icon={<LucideShieldCheck className="w-4 h-4" />}
              variant="secondary"
              onClick={handleAction}
              className="px-6"
            >
              Konfirmasi
            </ActionButton>
          </div>
        </div>
      </BaseModal>

    </div>
  );
}