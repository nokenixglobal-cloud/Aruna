//=================================================================================
// D:\aruna\apps\web\components\company\units\setting\BrandConfigurationManager.tsx
//=================================================================================


"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TextInput from "@/components/ui/forms/TextInput";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

type ProductBrand = {
id: string;
name: string;
description?: string;
is_active?: boolean;
is_custom?: boolean;
};

interface Props {
unitId?: string;
tenantId?: string;
showHeader?: boolean;
}

export default function BrandConfigurationManager({
unitId,
tenantId,
showHeader = true,
}: Props) {
const router = useRouter();
const { user } = useDashboardData();
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const tenant = tenantId || user?.tenant_id;

/* ================= STATE ================= */
const [brands, setBrands] = useState<ProductBrand[]>([]);
const [customBrands, setCustomBrands] = useState<ProductBrand[]>([]);
const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
const [customIdMap, setCustomIdMap] = useState<Record<string, string>>({});

const [openForm, setOpenForm] = useState(false);
const [customMode, setCustomMode] = useState(false);
const [openList, setOpenList] = useState(true);

const [customName, setCustomName] = useState("");
const [description, setDescription] = useState("");

const allBrands = [...brands, ...customBrands];

/* ================= LOAD MASTER ================= */
useEffect(() => {
  if (!tenant || !unitId) return;

  const load = async () => {
    const res = await fetch(`${API}/marketplace/brands/unit/${unitId}`, {
      credentials: "include",
      cache: "no-store",
    });

    const json = await res.json();
    setBrands(json.data ?? json ?? []);
  };

  load();
}, [tenant, unitId]);

/* ================= LOAD CONFIG ================= */
const loadConfig = async () => {
try {
let endpoint = "";

  if (unitId) {
    endpoint = `${API}/tenant/unit/${unitId}/brand-configuration`;
  } else if (tenant) {
    endpoint = `${API}/tenant/${tenant}/brand-configuration`;
  } else return;

  const res = await fetch(endpoint, {
    credentials: "include",
  });

  const json = await res.json();
  const data = json?.data || [];

  const ids = data
    .map((d: any) => d.brand_id)
    .filter(Boolean);

  setSelectedBrands(ids);
} catch (err) {
  console.error("LOAD CONFIG ERROR:", err);
}

};

useEffect(() => {
if (!unitId && !tenant) return;
loadConfig();
}, [unitId, tenant]);

/* ================= DERIVED ================= */
const availableBrands = allBrands.filter(
(b) => !selectedBrands.includes(b.id)
);

/* ================= ADD ================= */
const handleAdd = () => {
if (customMode) {
if (!customName.trim()) return;

  const newId = `custom-brand-${Date.now()}`;

  const newBrand: ProductBrand = {
    id: newId,
    name: customName,
    description,
    is_custom: true,
  };

  setCustomBrands((prev) => [...prev, newBrand]);

  setSelectedBrands((prev) =>
    prev.includes(newId) ? prev : [...prev, newId]
  );
} else {
  if (!selectedBrandId) return;

  const id = String(selectedBrandId);

  setSelectedBrands((prev) =>
    prev.includes(id) ? prev : [...prev, id]
  );
}

setCustomName("");
setDescription("");
setSelectedBrandId(null);
setOpenForm(false);
setCustomMode(false);

};

/* ================= SAVE ================= */
const handleSave = async () => {
try {
if (!selectedBrands.length) {
alert("Pilih minimal 1 brand");
return;
}

  const newBrandMap: Record<string, string> = {};

  const customSelectedBrands: ProductBrand[] = selectedBrands
    .filter((id) => id.startsWith("custom-brand-"))
    .map((id) => customBrands.find((b) => b.id === id))
    .filter((b): b is ProductBrand => !!b);

  /* ================= CREATE CUSTOM ================= */
  for (const b of customSelectedBrands) {
    try {
      const res = await fetch(
        `${API}/marketplace/brands?unit_uuid=${unitId}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: b.name,
            kode: b.name
              .toLowerCase()
              .replace(/\s+/g, "-")
              .replace(/[^a-z0-9\-]/g, "")
              .slice(0, 20),
            description: b.description,
          }),
        }
      );

      const json = await res.json();
      const createdId = json?.data?.id || json?.id;

      if (res.ok && createdId) {
        newBrandMap[b.id] = createdId;

        setCustomIdMap((prev) => ({
          ...prev,
          [b.id]: createdId,
        }));
      }
    } catch (err) {
      console.error("CREATE BRAND ERROR:", err);
      continue;
    }
  }

  /* ================= REPLACE ID ================= */
  const updatedIds = selectedBrands.map((id) =>
    newBrandMap[id] ? newBrandMap[id] : id
  );

  /* ================= FILTER VALID ================= */
  const finalIds = updatedIds.filter(
    (id) => id && !id.startsWith("custom-brand-")
  );

  const uniqueIds = Array.from(new Set(finalIds));

  if (!uniqueIds.length) {
    alert("Tidak ada brand valid");
    return;
  }

  /* ================= SAVE CONFIG ================= */
  let endpoint = "";

  if (unitId) {
    endpoint = `${API}/tenant/unit/${unitId}/brand-configuration`;
  } else if (tenant) {
    endpoint = `${API}/tenant/${tenant}/brand-configuration`;
  } else {
    alert("Scope tidak valid");
    return;
  }

  await fetch(endpoint, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brand_ids: uniqueIds,
    }),
  });

  alert("Konfigurasi brand berhasil disimpan");
  await loadConfig();
} catch (err) {
  console.error(err);
  alert("Gagal menyimpan brand");
}

};

/* ================= UI ================= */
  return ( <div className="px-2 pb-24 space-y-6">
  {showHeader && (
    <PageHeader
      title="Konfigurasi Brand"
      subtitle="Pilih brand"
      icon={<Plus size={24} />}
      gradient
      className="mt-3"    
      actions={
        <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
        >
            Kembali </ActionButton>
         }
         />
      )}

    {!openForm && (
      <ActionButton onClick={() => setOpenForm(true)}>
        + Tambah Brand
      </ActionButton>
    )}

    {openForm && (
      <GlassCard className="p-6 space-y-4">
        <div className="grid grid-cols-7 gap-3">
          {!customMode ? (
            <>
              <div className="col-span-2">
                <AutoCompleteInput
                  label="Brand"
                  mode="local"
                  options={availableBrands}
                  value={selectedBrandId}
                  valueKey="id"
                  labelKey="name"
                  onChange={(val, item) => {
                    setSelectedBrandId(val);
                    setDescription(item?.description || "");
                  }}
                />
              </div>

              <div className="col-span-5">
                <TextInput
                  label="Keterangan"
                  value={description}
                  onChange={(v) => setDescription(String(v))}
                />
              </div>
            </>
          ) : (
            <>
              <div className="col-span-2">
                <TextInput
                  label="Nama"
                  value={customName}
                  onChange={(v) => setCustomName(String(v))}
                />
              </div>

              <div className="col-span-5">
                <TextInput
                  label="Keterangan"
                  value={description}
                  onChange={(v) => setDescription(String(v))}
                />
              </div>
            </>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <ActionButton
            variant="outline"
            onClick={() => {
              setOpenForm(false);
              setCustomMode(false);
              setSelectedBrandId(null);
              setCustomName("");
              setDescription("");
            }}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="secondary"
            onClick={() => setCustomMode(!customMode)}
          >
            {customMode ? "Pilih dari Master" : "Custom"}
          </ActionButton>

          <ActionButton onClick={handleAdd}>
            Tambahkan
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
          {selectedBrands.map((id, i) => {
            const brand = allBrands.find((b) => b.id === id);
            if (!brand) return null;

            return (
              <GlassCard key={id} className="px-4 py-3 text-sm">
                <div className="flex justify-between items-center">

                  <div className="flex items-center gap-3">
                    <span className="opacity-50">{i + 1}.</span>

                    <RowActionMenu
                      actions={[
                        {
                          label: "Hapus",
                          icon: <Trash2 size={16} />,
                          danger: true,
                          onClick: async () => {
                            if (!confirm("Yakin hapus brand ini?")) return;

                            try {
                              let realId = id;

                              if (id.startsWith("custom-brand-")) {
                                realId = customIdMap[id];
                              }

                              if (!realId) return;

                              const updatedIds = selectedBrands
                                .filter((v) => v !== id)
                                .map((v) =>
                                  v.startsWith("custom-brand-")
                                    ? customIdMap[v]
                                    : v
                                )
                                .filter(Boolean);

                              let endpoint = "";

                              if (unitId) {
                                endpoint = `${API}/tenant/unit/${unitId}/brand-configuration`;
                              } else if (tenant) {
                                endpoint = `${API}/tenant/${tenant}/brand-configuration`;
                              }

                              await fetch(endpoint, {
                                method: "PUT",
                                credentials: "include",
                                headers: {
                                  "Content-Type": "application/json",
                                },
                                body: JSON.stringify({
                                  brand_ids: updatedIds,
                                }),
                              });

                              await fetch(
                                `${API}/marketplace/brands/unit/${unitId}/${realId}`,
                                {
                                  method: "DELETE",
                                  credentials: "include",
                                }
                              );

                              setSelectedBrands((prev) =>
                                prev.filter((v) => v !== id)
                              );

                              setCustomBrands((prev) =>
                                prev.filter((b) => b.id !== id)
                              );
                            } catch (err) {
                              console.error("DELETE ERROR:", err);
                            }
                          },
                        },
                      ]}
                    />

                    <div className="flex items-center gap-3">
                      <div className="flex items-center text-sm flex-wrap">
                        <span className="font-semibold">{brand.name}</span>

                        {brand.description && (
                          <>
                            <span className="mx-3 opacity-40">||</span>
                            <span className="opacity-60">{brand.description}</span>
                          </>
                        )}
                      </div>

                      <StatusPill active={brand.is_active ?? true} />
                    </div>
                  </div>

                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
        <div className="flex justify-end pt-4">
          <ActionButton onClick={handleSave}>
            Simpan Konfigurasi
          </ActionButton>
        </div>
    </GlassCard>
  </div>
  );
}
