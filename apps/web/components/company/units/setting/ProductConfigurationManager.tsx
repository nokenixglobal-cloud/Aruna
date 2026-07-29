//===================================================================================
// D:\aruna\apps\web\components\company\units\setting\ProductConfigurationManager.tsx
//===================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Power,
  Trash2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */
type ProductCategory = {
  id: string;
  code?: string;
  name: string;
  description?: string;
  is_custom?: boolean;
};

type ProductType = {
  id: string;
  code?: string;
  name: string;
  description?: string;
  product_category_id: string;
  is_custom?: boolean;
  is_active?: boolean;
};

interface Props {
  tenantId?: string;
  unitId?: string;
  showHeader?: boolean;
}

export default function ProductConfigurationManager({
  tenantId,
  unitId,
  showHeader = true,
}: Props) {
  const router = useRouter();

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* ================= STATE ================= */
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);

  const [customCategories, setCustomCategories] = useState<ProductCategory[]>([]);
  const [customTypes, setCustomTypes] = useState<ProductType[]>([]);

  const allCategories = [...categories, ...customCategories];
  const allTypes = [...types, ...customTypes];

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const [selectedKategoriId, setSelectedKategoriId] = useState<string | null>(null);
  const [selectedJenisId, setSelectedJenisId] = useState<string | null>(null);

  const [openKategori, setOpenKategori] = useState<string | null>(null);
  const [openFormKategori, setOpenFormKategori] = useState(false);
  const [openFormJenis, setOpenFormJenis] = useState<string | null>(null);

  const [ketKategori, setKetKategori] = useState("");
  const [ketJenis, setKetJenis] = useState("");

  const [customModeKategori, setCustomModeKategori] = useState(false);
  const [customModeJenis, setCustomModeJenis] = useState(false);

  const [customNamaKategori, setCustomNamaKategori] = useState("");
  const [customNamaJenis, setCustomNamaJenis] = useState("");
  const [configData, setConfigData] = useState<any[]>([]);
	const [kodeKategori, setKodeKategori] = useState("");
	const [kodeJenis, setKodeJenis] = useState("");

/* ================= LOAD MASTER ================= */
  useEffect(() => {
    const load = async () => {
      const categoryUrl = unitId
        ? `${API}/marketplace/product-categories/unit/${unitId}`
        : `${API}/marketplace/product-categories`;

      const typeUrl = unitId
        ? `${API}/marketplace/product-types/unit/${unitId}`
        : `${API}/marketplace/product-types`;

      const [cRes, tRes] = await Promise.all([
        fetch(categoryUrl, { credentials: "include" }),
        fetch(typeUrl, { credentials: "include" }),
      ]);

      const cJson = await cRes.json();
      const tJson = await tRes.json();

      setCategories(Array.isArray(cJson) ? cJson : cJson?.data || []);
      setTypes(Array.isArray(tJson) ? tJson : tJson?.data || []);
    };

    load();
  }, [unitId]);

  /* ================= LOAD CONFIG ================= */
  useEffect(() => {
    const loadConfig = async () => {
      if (!unitId) return;
      if (!categories.length || !types.length) return;

      const res = await fetch(
        `${API}/tenant/unit/${unitId}/product-configuration`,
        { credentials: "include" }
      );

      const json = await res.json();
      const data = json?.data || [];

      // 🔥 ambil semua type id dari BE
      const typeIdsFromConfig = data.map((item: any) =>
        String(item.product_type_id)
      );

      // 🔥 mapping ulang berdasarkan MASTER types
      const normalizedMap: Record<string, any> = {};

      types.forEach((t) => {
        const typeId = String(t.id);

        const exists = data.some(
          (item: any) => String(item.product_type_id) === typeId
        );

        if (!exists) return;

        const catId = String(t.product_category_id);

        if (!normalizedMap[catId]) {
          normalizedMap[catId] = {
            category_id: catId,
            category_name:
              categories.find((c) => String(c.id) === catId)?.name || "",
            category_code:
              categories.find((c) => String(c.id) === catId)?.code || "",
            category_description:
              categories.find((c) => String(c.id) === catId)?.description || "",
            product_type_ids: [],
            product_types: [],
            is_active: true,
          };
        }

        normalizedMap[catId].product_type_ids.push(typeId);

normalizedMap[catId].product_types.push({
  id: typeId,
  name: t.name,
  code: t.code,
  description: t.description,
  is_active: true,
});
      });

      setConfigData(Object.values(normalizedMap));
    };

    loadConfig();
  }, [unitId, categories, types]);
  /* ================= DERIVED ================= */

  // ambil semua category & type dari config (source of truth)
  const configuredCategoryIds = configData.map(
    (d) => String(d.category_id)
  );

  const configuredTypeIds = configData.flatMap((d) =>
    (d.product_type_ids || []).map((id: string) => String(id))
  );

  // filter kategori yang belum masuk config
  const availableCategories = allCategories.filter(
    (c) => !configuredCategoryIds.includes(String(c.id))
  );

  // filter jenis berdasarkan kategori & belum ada di config
  const getAvailableTypes = (categoryId: string) =>
    allTypes.filter(
      (t) =>
        String(t.product_category_id) === String(categoryId) &&
        !configuredTypeIds.includes(String(t.id))
    );

/* ================= ACTION ================= */
const handleAddKategori = () => {
  if (customModeKategori) {
    const newId = `custom-cat-${Date.now()}`;

    if (!customNamaKategori.trim()) return;

    const newCat: ProductCategory = {
      id: newId,
      name: customNamaKategori,
      description: ketKategori,
      is_custom: true,
    };

    setCustomCategories((prev) => [...prev, newCat]);
    setConfigData((prev) => [
      ...prev,
      {
        category_id: newId,
        product_type_ids: [],
        is_active: true,
      },
    ]);

    setCustomNamaKategori("");
  } else {
    if (
      !selectedKategoriId ||
      configData.some((c) => c.category_id === selectedKategoriId)
    ) return;
    setConfigData((prev) => [
      ...prev,
      {
        category_id: selectedKategoriId,
        product_type_ids: [],
        is_active: true,
      },
    ]);
  }

  setKetKategori("");
  setSelectedKategoriId(null);
  setOpenFormKategori(false);
  setCustomModeKategori(false);
};

  const handleAddJenis = (categoryId: string) => {
    if (customModeJenis) {
      const newId = `custom-type-${Date.now()}`;

      if (!customNamaJenis.trim()) return;

      const newType: ProductType = {
        id: newId,
        name: customNamaJenis,
        description: ketJenis,
        product_category_id: categoryId,
        is_custom: true,
      };

      setCustomTypes((prev) => [...prev, newType]);

      setConfigData((prev) =>
        prev.map((c) =>
          c.category_id === categoryId
            ? {
                ...c,
                product_type_ids: [...(c.product_type_ids || []), newId], // 🔥 WAJIB
                product_types: [
                  ...(c.product_types || []),
                  {
                    id: newId,
                    name: customNamaJenis,
                    code: kodeJenis,
                    description: ketJenis,
                    is_active: true,
                  },
                ],
              }
            : c
        )
      );

      setCustomNamaJenis("");
    } else {
      if (
        !selectedJenisId ||
        configData
          .find((c) => c.category_id === categoryId)
          ?.product_type_ids?.includes(selectedJenisId)
      ) return;

      const selected = allTypes.find((t) => t.id === selectedJenisId);

      setConfigData((prev) =>
        prev.map((c) =>
          c.category_id === categoryId
            ? {
                ...c,
                product_type_ids: [...(c.product_type_ids || []), selectedJenisId],
                product_types: [
                  ...(c.product_types || []),
                  {
                    id: selectedJenisId,
                    name: selected?.name,
                    code: selected?.code,
                    description: selected?.description,
                    is_active: true,
                  },
                ],
              }
            : c
        )
      );
    }

    setKetJenis("");
    setSelectedJenisId(null);
    setOpenFormJenis(null);
    setCustomModeJenis(false);
  };

  /* ================= SAVE CONFIGURASI ================= */
  const handleSaveConfiguration = async () => {
    try {
      const totalTypes = configData.reduce(
        (acc, c) => acc + (c.product_type_ids?.length || 0),
        0
      );

      if (!totalTypes) {
        alert("Pilih minimal 1 jenis produk");
        return;
      }

      // ================= 1. SAVE CUSTOM CATEGORY =================
      const newCategoryMap: Record<string, string> = {};

for (const c of customCategories) {
  if (!c.id.startsWith("custom-cat-")) continue;

  // 🔥 CEK SUDAH ADA DI MASTER UNIT
  const existing = categories.find(
    (x) => x.name.toLowerCase() === c.name.toLowerCase()
  );

  if (existing) {
    newCategoryMap[c.id] = existing.id;
    continue;
  }

  const res = await fetch(`${API}/marketplace/product-categories?unit_uuid=${unitId}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: c.name,
      code: `${c.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      description: c.description,
    }),
  });

  const json = await res.json();
  const id = json?.data?.id || json?.id;

  if (id) newCategoryMap[c.id] = id;
}

      // ================= 2. MAP TYPE CATEGORY =================
        const mappedTypes = customTypes
          .filter((t) => t.id.startsWith("custom-type-"))
          .map((t): ProductType | null => {
            const mappedCategoryId =
              newCategoryMap[t.product_category_id] || t.product_category_id;

            if (!mappedCategoryId) return null;

            return {
              ...t,
              product_category_id: mappedCategoryId,
            };
          })
          .filter((t): t is ProductType => t !== null);

      // ================= 3. SAVE CUSTOM TYPES =================
      const newTypeIds: string[] = [];

for (const t of mappedTypes) {

  // 🔥 CEK SUDAH ADA
  const existing = types.find(
    (x) =>
      x.name.toLowerCase() === t.name.toLowerCase() &&
      String(x.product_category_id) === String(t.product_category_id)
  );

  if (existing) {
    newTypeIds.push(existing.id);
    continue;
  }

  const res = await fetch(`${API}/marketplace/product-types?unit_uuid=${unitId}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: t.name,
      code: `${t.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      description: t.description,
      product_category_id: t.product_category_id,
    }),
  });

  const json = await res.json();
  const newId = json?.data?.id || json?.id;

  if (newId) newTypeIds.push(newId);
}
              
        if (customTypes.length && !newTypeIds.length) {
          console.error("Custom type gagal tersimpan");
          return;
        }
      // ================= 4. ENDPOINT =================
      let endpoint = "";

      if (unitId && unitId !== "undefined") {
        endpoint = `${API}/tenant/unit/${unitId}/product-configuration`;
      } else if (tenantId) {
        endpoint = `${API}/tenant/${tenantId}/product-configuration`;
      } else {
        alert("Scope tidak valid");
        return;
      }

      // ================= 5. NORMALIZE CONFIG =================
      const normalizedConfig = configData.map((c) => {
        const newCatId =
          newCategoryMap[c.category_id] || c.category_id;

        const newTypeIdsMapped = (c.product_type_ids || []).map((id: string) => {
          if (id.startsWith("custom-type-")) {
            const index = mappedTypes.findIndex((t) => t.id === id);
            return newTypeIds[index];
          }
          return id;
        });

        return {
          category_id: newCatId,
          product_type_ids: newTypeIdsMapped,
        };
      });

      // ================= 6. FLATTEN =================
      const validCategoryIds = normalizedConfig.map((c) => c.category_id);

      const validTypeIds = normalizedConfig.flatMap((c) => c.product_type_ids);

      // ================= VALIDASI =================
      if (!validTypeIds.length) {
        alert("Jenis produk tidak valid");
        return;
      }

      if (!validTypeIds.length) {
        alert("Jenis produk tidak valid");
        return;
      }

      // ================= 7. SAVE =================
      const res = await fetch(endpoint, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_type_ids: [...new Set(validTypeIds)],
          category_ids: [...new Set(validCategoryIds)],
          ...(unitId ? { unit_uuid: unitId } : {}),
          ...(tenantId ? { tenant_id: tenantId } : {}),
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Gagal menyimpan");
      }

        setConfigData((prev) => {
          const map = new Map();

          prev.forEach((c) => {
            map.set(c.category_id, {
              ...c,
              product_type_ids: [...new Set(c.product_type_ids || [])],
            });
          });

          return Array.from(map.values());
        });
      alert("Konfigurasi berhasil disimpan");

    } catch (err) {
      console.error("SAVE CONFIG ERROR:", err);
      alert("Gagal menyimpan konfigurasi");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="px-2 pb-24 space-y-6">

      {showHeader && (
        <PageHeader
          title="Konfigurasi Produk"
          subtitle="Kategori & Jenis (Support Custom)"
          icon={<Plus size={24} />}
          gradient
          className="mt-3"    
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
      )}

      {/* ================= FORM KATEGORI ================= */}
      {!openFormKategori && (
        <ActionButton onClick={() => setOpenFormKategori(true)}>
          + Tambah Kategori
        </ActionButton>
      )}

      {openFormKategori && (
        <GlassCard className="p-6 space-y-4">
					<div className="grid grid-cols-7 gap-3">
						{!customModeKategori ? (
							<>
								<div className="col-span-3">
									<AutoCompleteInput
										label="Kategori"
										mode="local"
										options={availableCategories}
										value={selectedKategoriId}
										valueKey="id"
										labelKey="name"
										onChange={(val, item) => {
											setSelectedKategoriId(val);
											setKetKategori(item?.description || "");
										}}
									/>
								</div>

								<div className="col-span-4">
									<TextInput
										label="Keterangan"
										value={ketKategori}
										onChange={(v) => setKetKategori(String(v))}
									/>
								</div>
							</>
						) : (
							<>
								<div className="col-span-1">
									<TextInput
										label="Kode"
										value={kodeKategori}
										onChange={(v) => setKodeKategori(String(v))}
									/>
								</div>

								<div className="col-span-2">
									<TextInput
										label="Nama"
										value={customNamaKategori}
										onChange={(v) => setCustomNamaKategori(String(v))}
									/>
								</div>

								<div className="col-span-4">
									<TextInput
										label="Keterangan"
										value={ketKategori}
										onChange={(v) => setKetKategori(String(v))}
									/>
								</div>
							</>
						)}
					</div>
          <div className="flex gap-2 flex-wrap">
            <ActionButton
              variant="outline"
              onClick={() => {
                setOpenFormKategori(false);
                setCustomModeKategori(false);
                setSelectedKategoriId(null);
                setKetKategori("");
              }}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="secondary"
              onClick={() => setCustomModeKategori(!customModeKategori)}
            >
              {customModeKategori ? "Pilih dari Master" : "Custom"}
            </ActionButton>

            <ActionButton onClick={handleAddKategori}>
              Tambahkan
            </ActionButton>
          </div>
        </GlassCard>
      )}

      {/* ================= LIST ================= */}
      <div className="space-y-4">
        {configData.map((config, index) => {
          const catId = config.category_id;
          const kategori = allCategories.find((c) => c.id === catId);
          const availableTypes = getAvailableTypes(catId);

          const isCustomCat = String(catId).startsWith("custom-cat-");

          return (
            <GlassCard key={`${config.category_id}-${index}`}>
              <div className="flex justify-between items-center p-4">

                <div className="flex items-center gap-3">
                  <button onClick={() => setOpenKategori(openKategori === catId ? null : catId)}>
                    {openKategori === catId ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>

                  <span className="opacity-50 text-sm">
                    {String(index + 1).padStart(2, "0")}.
                  </span>

                  <RowActionMenu
                    actions={[
                      {
                        label: config.is_active ? "Nonaktifkan" : "Aktifkan",
                        icon: <Power size={16} />,
                        onClick: async () => {
                          if (!isCustomCat) {
                            await fetch(`${API}/marketplace/product-categories/${catId}/deactivate`, {
                              method: "PATCH",
                              credentials: "include",
                            });
                          }

                          setConfigData((prev) =>
                            prev.filter((c) => c.category_id !== catId)
                          );
                        },
                      },
                      {
                        label: "Hapus",
                        icon: <Trash2 size={16} />,
                        danger: true,
                        onClick: async () => {

                          // 🔥 skip BE kalau custom
                          if (!isCustomCat) {
                            await fetch(`${API}/marketplace/product-categories/${catId}?unit_uuid=${unitId}`, {
                              method: "DELETE",
                              credentials: "include",
                            });
                          }

                          setConfigData((prev) =>
                            prev.filter((c) => c.category_id !== catId)
                          );
                        },
                      },
                    ]}
                  />

                    <div className="flex items-center gap-3">
                      <div className="flex items-center text-sm flex-wrap">
                        <span className="font-semibold">{kategori?.name}</span>
                        {kategori?.code && (
                          <>
                            <span className="mx-3 opacity-40">||</span>
                            <span>Kode: {kategori.code}</span>
                          </>
                        )}
                        {kategori?.description && (
                          <>
                            <span className="mx-3 opacity-40">||</span>
                            <span className="opacity-60">{kategori.description}</span>
                          </>
                        )}
                      </div>
                      <StatusPill active />
                    </div>
                  </div>

                <ActionButton
                  variant="secondary"
                  icon={Plus}
                  onClick={() => {
                    setOpenKategori(catId);
                    setOpenFormJenis(catId);
                  }}
                >
                  Tambah Jenis
                </ActionButton>
              </div>

              {/* ================= TYPES ================= */}
              {openKategori === catId && (
                <div className="px-6 pb-4 space-y-2 ml-12 border-l border-white/10 pl-4">
                  {(config.product_types || []).map((t: any, i: number) => {

                    const isCustomType = String(t.id).startsWith("custom-type-");

                    return (
                      <GlassCard key={t.id} className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <span className="opacity-50">{i + 1}.</span>

                          <RowActionMenu
                            actions={[
                              {
                                label: t?.is_active ? "Nonaktifkan" : "Aktifkan",
                                icon: <Power size={16} />,
                                onClick: async () => {

                                  if (!isCustomType) {
                                    await fetch(`${API}/marketplace/product-types/${t.id}/deactivate`, {
                                      method: "PATCH",
                                      credentials: "include",
                                    });
                                  }

                                  setConfigData((prev) =>
                                    prev.map((c) =>
                                      c.category_id === catId
                                        ? {
                                            ...c,
                                            product_types: c.product_types.filter((x: any) => x.id !== t.id),
                                            product_type_ids: c.product_type_ids.filter((id: string) => id !== t.id),
                                          }
                                        : c
                                    )
                                  );
                                },
                              },
                              {
                                label: "Hapus",
                                icon: <Trash2 size={16} />,
                                danger: true,
                                onClick: async () => {

                                  // 🔥 skip BE kalau custom
                                  if (!isCustomType) {
                                    await fetch(`${API}/marketplace/product-types/${t.id}?unit_uuid=${unitId}`, {
                                      method: "DELETE",
                                      credentials: "include",
                                    });
                                  }

                                  setConfigData((prev) =>
                                    prev.map((c) =>
                                      c.category_id === catId
                                        ? {
                                            ...c,
                                            product_types: c.product_types.filter((x: any) => x.id !== t.id),
                                            product_type_ids: c.product_type_ids.filter((id: string) => id !== t.id),
                                          }
                                        : c
                                    )
                                  );
                                },
                              },
                            ]}
                          />

                          <div className="flex items-center gap-3">
                            <div className="flex items-center text-sm flex-wrap">
                              <span className="font-semibold">{t.name}</span>
                              {t.description && (
                                <>
                                  <span className="mx-3 opacity-40">||</span>
                                  <span className="opacity-60">{t.description}</span>
                                </>
                              )}
                            </div>
                            <StatusPill active />
                          </div>
                        </div>
                      </GlassCard>
                    );
                  })}
                </div>
              )}

              {/* ================= FORM JENIS ================= */}
              {openKategori === catId && openFormJenis === catId && (
                <GlassCard className="mt-2 p-4 space-y-4">
                  <div className="grid grid-cols-7 gap-3">
                    {!customModeJenis ? (
                      <>
                        <div className="col-span-3">
                          <AutoCompleteInput
                            label="Jenis"
                            mode="local"
                            options={availableTypes}
                            value={selectedJenisId}
                            valueKey="id"
                            labelKey="name"
                            onChange={(val, item) => {
                              setSelectedJenisId(val);
                              setKetJenis(item?.description || "");
                            }}
                          />
                        </div>

                        <div className="col-span-4">
                          <TextInput
                            label="Keterangan"
                            value={ketJenis}
                            onChange={(v) => setKetJenis(String(v))}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="col-span-1">
                          <TextInput
                            label="Kode"
                            value={kodeJenis}
                            onChange={(v) => setKodeJenis(String(v))}
                          />
                        </div>
                        <div className="col-span-2">
                          <TextInput
                            label="Nama"
                            value={customNamaJenis}
                            onChange={(v) => setCustomNamaJenis(String(v))}
                          />
                        </div>
                        <div className="col-span-4">
                          <TextInput
                            label="Keterangan"
                            value={ketJenis}
                            onChange={(v) => setKetJenis(String(v))}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <ActionButton
                      variant="outline"
                      onClick={() => {
                        setOpenFormJenis(null);
                        setCustomModeJenis(false);
                        setSelectedJenisId(null);
                        setKetJenis("");
                      }}
                    >
                      Batal
                    </ActionButton>

                    <ActionButton
                      variant="secondary"
                      onClick={() => setCustomModeJenis(!customModeJenis)}
                    >
                      {customModeJenis ? "Pilih dari Master" : "Custom"}
                    </ActionButton>

                    <ActionButton onClick={() => handleAddJenis(catId)}>
                      Tambahkan
                    </ActionButton>
                  </div>
                </GlassCard>
              )}
            </GlassCard>
          );
        })}

        {/* ================= SAVE ACTION ================= */}
        <div className="flex justify-end pt-4">
          <ActionButton
            onClick={handleSaveConfiguration}
          >
            Simpan Konfigurasi
          </ActionButton>
        </div>         
      </div>
    </div>
  );
}