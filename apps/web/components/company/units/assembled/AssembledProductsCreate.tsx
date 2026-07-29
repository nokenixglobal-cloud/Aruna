//=================================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledProductsCreate.tsx
//=================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, ArrowLeft, Save } from "lucide-react";

import { useDashboardData } from "@/app/dashboard/DashboardDataContext";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type TenantProductConfig = {
  product_type_id: string;
  product_type_name: string;
  product_category_id?: string | null;
  product_category_name?: string | null;
};

type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
  unit_uuid?: string;
  product_unit_id?: string;
};

type MaterialRow = {
  id: string;
  product_id: string | null;
  variant_id?: string | null;
  coefficient: number;
  unit_name: string;
  unit_price: number;
  unit_uuid?: string | null;
};

type CostType = "amount" | "percent";

/* ================= PAGE ================= */

type Props = {
  unitId: string;
};

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export default function AssembledProductsCreate({ unitId }: Props) {
  const router = useRouter();
  const { user } = useDashboardData();

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= MASTER ================= */
  const [createMode, setCreateMode] = useState("new");
  const [copySourceId, setCopySourceId] = useState("");
  const [assembledSources, setAssembledSources] = useState<any[]>([]);

  const [configs, setConfigs] = useState<TenantProductConfig[]>([]);
  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  
  /* ================= FORM ================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");
  const [baseUnit, setBaseUnit] = useState<string | undefined>(undefined);
  const [pricingUnit, setPricingUnit] = useState<string | undefined>(undefined);

  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");  
  const [name, setName] = useState("");    


  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [gallery, setGallery] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [materials, setMaterials] = useState<MaterialRow[]>([
    {
      id: crypto.randomUUID(),
      product_id: null,
      variant_id: null,
      coefficient: 1,
      unit_name: "",
      unit_price: 0,
    },
  ]);

  const addMaterial = () => {
    setMaterials((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        product_id: null,
        variant_id: null,
        coefficient: 1,
        unit_name: "",
        unit_price: 0,
      },
    ]);
  };

  const removeMaterial = (idx: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMaterial = (idx: number, data: Partial<MaterialRow>) => {
    setMaterials((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...data } : row))
    );
  };

  /* ================= CALC ================= */

  const materialSubtotal = materials.reduce(
    (sum, r) => sum + r.coefficient * r.unit_price,
    0
  );

  const calcCost = (base: number, value: number, type: CostType) =>
    type === "percent" ? (base * value) / 100 : value;

  const [overheadValue, setOverheadValue] = useState(0);
  const [overheadType, setOverheadType] = useState<CostType>("amount");

  const [laborValue, setLaborValue] = useState(0);
  const [laborType, setLaborType] = useState<CostType>("amount");

  const [profitValue, setProfitValue] = useState(0);
  const [profitType, setProfitType] = useState<CostType>("amount");
  const [coefInputs, setCoefInputs] = useState<Record<string, string>>({});
  const [costInputs, setCostInputs] = useState<Record<string, string>>({});

  const safe = (n: number) => (isNaN(n) || n < 0 ? 0 : n);

  const overheadCost = safe(calcCost(materialSubtotal, overheadValue, overheadType));
  const laborCost = safe(calcCost(materialSubtotal, laborValue, laborType));
  const profitCost = safe(calcCost(materialSubtotal, profitValue, profitType));

  const totalPrice =
    materialSubtotal + overheadCost + laborCost + profitCost;

  /* ================= DERIVED ================= */

  const categories = useMemo(() => {
    const map = new Map<string, { value: string; label: string }>();

    configs.forEach((c) => {
      if (c.product_category_id && c.product_category_name) {
        map.set(c.product_category_id, {
          value: c.product_category_id,
          label: c.product_category_name,
        });
      }
    });

    return Array.from(map.values());
  }, [configs]);

  const productTypes = useMemo(() => {
    if (!categoryId) return [];

    return configs
      .filter((c) => String(c.product_category_id) === String(categoryId))
      .map((c) => ({
        value: c.product_type_id,
        label: c.product_type_name,
      }));
  }, [configs, categoryId]);

  useEffect(() => {
    if (!unitId) return;

    fetch(
      `${API}/api/assembled-products?unit_uuid=${unitId}`,
      { credentials: "include" }
    )
      .then((r) => r.json())
      .then((res) =>
        setAssembledSources(res.data || [])
      );
  }, [unitId]);
    
  /* ================= LOAD MASTER ================= */
  useEffect(() => {
    if (!unitId) return;
    const load = async () => {
      try {
        const [configRes, typeRes, unitResRaw] = await Promise.all([
          fetch(`${API}/api/tenant/unit/${unitId}/product-configuration`, {
            credentials: "include",
          }).then((r) => r.json()),

          fetch(`${API}/api/marketplace/product-types`, {
            credentials: "include",
          }).then((r) => r.json()),

          // ✅ FIX DI SINI
          fetch(
            `${API}/api/tenant/unit/${unitId}/product-units/configuration`,
            {
              credentials: "include",
            }
          ),
        ]);

        // 🔥 HANDLE RESPONSE UNIT (JANGAN LANGSUNG .json())
        let unitRes: any = [];
        if (unitResRaw.ok) {
          unitRes = await unitResRaw.json();
        } else {
          console.error("UNIT CONFIG ERROR:", unitResRaw.status);
          unitRes = { data: [] };
        }
        setConfigs(configRes?.data ?? []);
        setProductUnits(
          (unitRes?.data ?? []).map((u: any) => ({
            id: u.id,
            name: u.name,
            symbol: u.symbol,
            unit_uuid: u.unit_uuid,
            product_unit_id: u.product_unit_id,
          }))
        );
      } catch (err) {
        console.error("LOAD MASTER ERROR:", err);
        setConfigs([]);
        setProductUnits([]);
      }
    };
    load();
  }, [unitId]);
  /* ================= PRODUCTS ================= */

  const [products, setProducts] = useState<any[]>([]);
  useEffect(() => {
    if (!unitId) return;

    fetch(`${API}/api/products?unit_uuid=${unitId}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => setProducts(res.data || []));
  }, [unitId]);

  /* =================  UNIT ================= */  
  useEffect(() => {
    if (!pricingUnit && baseUnit) {
      setPricingUnit(baseUnit);
    }
  }, [baseUnit]);

  /* ================= MAPPING (FINAL FIXED + MULTI UNIT) ================= */

  const productOptions = useMemo(() => {
    const result: any[] = [];
    products.forEach((item) => {
      // ================= VARIANT =================
      if (item.price_mode === "VARIANT" && item.variants?.length) {
        item.variants.forEach((v: any) => {
          const base =
            v.units?.find((u: any) => u.is_base) ??
            v.units?.[0];
          const variantName = v.name
            ?.replace(item.name, "")
            ?.replace(/-/g, "")
            ?.trim();
          result.push({
            id: v.id,
            label: variantName
              ? `${item.name} (${variantName})`
              : item.name,
            product_id: item.id,
            variant_id: v.id,
            unit_name: base?.name || "",
            unit_price: Number(base?.selling_price || base?.price || 0),
            units: (v.units || []).map((u: any) => ({
              ...u,
              product_unit_id: u.product_unit_id,
            }))
          });
        });
      }

      // ================= SINGLE =================
      else {
        const base =
          item.units?.find((u: any) => u.is_base) ??
          item.units?.[0];

        result.push({
          id: item.id,
          label: item.name,

          product_id: item.id,
          variant_id: null,

          unit_name: base?.name || "",
          unit_price:
            Number(base?.price || 0) ||
            Number(item.price) ||
            0,

          units: item.units || [], // ✅ FIX WAJIB
        });
      }
    });
    return result;
  }, [products]);

  /* ================= SUBMIT ================= */
const handleSubmit = async () => {
  setLoading(true);

  try {
    /* ================= VALIDASI ================= */

    if (!name || !productTypeId) {
      alert("Nama & Jenis Produk wajib diisi");
      return;
    }

    if (
      !materials.length ||
      materials.some(
        (m) =>
          !m.product_id ||
          !m.unit_name ||
          Number(m.coefficient || 0) <= 0 ||
          Number(m.unit_price || 0) <= 0
      )
    ) {
      alert("Material belum lengkap");
      return;
    }

    if (!baseUnit) {
      alert("Satuan output wajib dipilih");
      return;
    }

    /* ================= UNIT ================= */

    const selectedUnit = productUnits.find(
      (u) => String(u.id) === String(baseUnit)
    );

    const selectedPricingUnit = productUnits.find(
      (u) => String(u.id) === String(pricingUnit)
    );

    if (!selectedUnit?.product_unit_id) {
      alert("Satuan tidak valid");
      return;
    }

    /* ================= FIX MATERIAL ================= */

    const fixedMaterials = materials.map((m) => ({
      ...m,
      coefficient:
        Number(coefInputs[m.id] ?? m.coefficient) || 0,
      unit_price: Number(m.unit_price || 0),
    }));

    /* ================= MATERIAL TOTAL ================= */

    const materialTotal = fixedMaterials.reduce(
      (sum, row) =>
        sum +
        Number(row.coefficient || 0) *
          Number(row.unit_price || 0),
      0
    );

    /* ================= BREAKDOWN FINAL ================= */

    const overheadFinal = Number(
      safe(
        calcCost(
          materialTotal,
          Number(overheadValue || 0),
          overheadType
        )
      )
    );

    const laborFinal = Number(
      safe(
        calcCost(
          materialTotal,
          Number(laborValue || 0),
          laborType
        )
      )
    );

    const profitFinal = Number(
      safe(
        calcCost(
          materialTotal,
          Number(profitValue || 0),
          profitType
        )
      )
    );

    /* ================= GRAND TOTAL ================= */

    const totalCost =
      materialTotal +
      overheadFinal +
      laborFinal;

    const estimatedPrice =
      totalCost + profitFinal;

    const marginPercent =
      totalCost > 0
        ? (profitFinal / totalCost) * 100
        : 0;

    /* ================= REQUEST ================= */

    const payload = {
      slug: slugify(name),
      product_category_id: categoryId || null,
      product_type_id: productTypeId,
      name,
      sku: sku || null,
      barcode: barcode || null,
      product_unit_id:
        selectedUnit.product_unit_id,
      pricing_unit_id:
        selectedPricingUnit?.product_unit_id || null,
      unit_uuid: unitId,
      short_description:
        shortDescription || null,
      description:
        description || null,
      materials: fixedMaterials.map((m) => ({
        product_id: m.product_id,
        variant_id: m.variant_id,
        quantity: Number(m.coefficient || 0),
        cost_per_unit: Number(
          m.unit_price || 0
        ),
        unit_uuid: m.unit_uuid ?? null,
        unit_name: m.unit_name ?? null,
      })),

      costing: {
        overhead_value: overheadFinal,
        overhead_type: overheadType,
        labor_value: laborFinal,
        labor_type: laborType,
        profit_value: profitFinal,
        profit_type: profitType,
        total_cost: totalCost,
        margin_percent: Number(
          marginPercent.toFixed(2)
        ),
        estimated_price: estimatedPrice,
      },
    };

    const res = await fetch(
      `${API}/api/assembled-products`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      throw new Error(
        "Gagal menyimpan produk"
      );
    }
    const data = await res.json();

    /* ================= UPLOAD IMAGE ================= */

    if (gallery?.length) {
      for (const file of gallery) {
        const formData =
          new FormData();

        formData.append("file", file);

        await fetch(
          `${API}/api/upload/assembled-product-image?assembledProductId=${data.id}`,
          {
            method: "POST",
            body: formData,
            credentials: "include",
          }
        );
      }
    }

    router.back();
  } catch (err: any) {
    alert(
      err?.message ||
        "Terjadi kesalahan"
    );
  } finally {
    setLoading(false);
  }
};

  /* ================= RENDER ================= */
  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Produk Rakitan Baru"
        subtitle="Template jasa & struktur produk custom"
				className="mt-3"         
        icon={<Layers />}
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= QUICK START COPY ================= */}
      <Section title="Sumber Data Produk">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-3">
            <AutoCompleteInput
              label="Mode Pembuatan"
              mode="local"
              options={[
                { value: "new", label: "Produk Baru" },
                { value: "copy", label: "Copy Produk Existing" },
              ]}
              value={createMode}
              valueKey="value"
              labelKey="label"
              onChange={(val) => setCreateMode(String(val))}
            />
          </div>

          {createMode === "copy" && (
            <div className="col-span-9">
              <AutoCompleteInput
                label="Pilih Produk Existing"
                mode="local"
                options={assembledSources.map((p) => ({
                  id: p.id,
                  label: p.name,
                }))}
                value={copySourceId}
                valueKey="id"
                labelKey="label"
                searchKeys={["label"]}
                onChange={(val) => {
                  const selected = assembledSources.find(
                    (p) => String(p.id) === String(val)
                  );

                  if (!selected) return;
                  setCopySourceId(String(val));

                  /* IDENTITAS */
                  const catId = String(
                    selected.product_category_id || ""
                  );

                  const typeId = String(
                    selected.product_type_id || ""
                  );

                  setCategoryId(catId);

                  setTimeout(() => {
                    setProductTypeId(typeId);
                  }, 150);

                  setName(
                    selected.name
                      ? `${selected.name} Copy`
                      : ""
                  );

                  setSku(selected.sku || "");
                  setBarcode(selected.barcode || "");

                  /* SATUAN (WAJIB pakai product_unit_id) */
                  setBaseUnit(
                    String(
                      selected.product_unit_id || ""
                    )
                  );

                  setPricingUnit(
                    String(
                      selected.pricing_unit_id ||
                      selected.product_unit_id ||
                      ""
                    )
                  );

                  /* DESKRIPSI */
                  setShortDescription(
                    selected.short_description || ""
                  );

                  setDescription(
                    selected.description || ""
                  );

                  /* MATERIAL */
                  setMaterials(
                    (selected.materials || []).length
                      ? selected.materials.map((m: any) => ({
                          id: crypto.randomUUID(),
                          product_id: m.product_id || null,
                          variant_id: m.variant_id || null,
                          coefficient: Number(
                            m.quantity || 1
                          ),
                          unit_name:
                            m.unit_name || "",
                          unit_price: Number(
                            m.cost_per_unit || 0
                          ),
                          unit_uuid:
                            m.unit_uuid || null,
                        }))
                      : []
                  );

                    /* COSTING */
                  setTimeout(() => {
                    const costing = selected.costing || {};

                    const overhead = Number(costing.overhead_cost || 0);
                    const labor = Number(costing.labor_cost || 0);
                    const profit = Number(costing.profit_cost || 0);

                    setOverheadType("amount");
                    setLaborType("amount");
                    setProfitType("amount");

                    setOverheadValue(overhead);
                    setLaborValue(labor);
                    setProfitValue(profit);

                    setCostInputs({
                      Overhead: overhead.toLocaleString("id-ID"),
                      "Jasa Produksi / Upah Kerja": labor.toLocaleString("id-ID"),
                      Keuntungan: profit.toLocaleString("id-ID"),
                    });
                  }, 150);
                }}
              />
            </div>
          )}
        </div>
      </Section>

      {/* IDENTITAS PRODUK*/}
      <Section title="Identitas Produk">
        <div className="grid grid-cols-10 gap-4">
          <div className="col-span-4">
            <AutoCompleteInput
              label="Kategori"
              key={categoryId}
              mode="local"
              options={categories}
              value={categoryId}
              valueKey="value"
              labelKey="label"
              onChange={(val) => {
                setCategoryId(val as string);
                setProductTypeId("");
              }}
            />
          </div>  
          <div className="col-span-4">
            <AutoCompleteInput
              label="Jenis Jasa / Produk"
              key={productTypeId}
              mode="local"
              options={productTypes}
              value={productTypeId}
              valueKey="value"
              labelKey="label"
              disabled={!categoryId}
              onChange={(val) => setProductTypeId(val as string)}
            />
          </div>
          <div className="col-span-2">          
            <AutoCompleteInput
              label="Satuan Output"
              key={baseUnit}
              mode="local"
              options={productUnits.map((u) => ({
                value: String(u.id),
                label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
              }))}
              value={baseUnit}
              valueKey="value"
              labelKey="label"
              onChange={(val) => setBaseUnit(val as string)}
            />   
          </div>
        </div>     

        <div className="grid grid-cols-9 gap-4">         
          <div className="col-span-2">  
            <TextInput
              label="SKU"
              value={sku}
              onChange={(value) => setSku(String(value))}
            />
          </div>          
          <div className="col-span-2">
            <TextInput
              label="Barcode"
              value={barcode}
              onChange={(value) => setBarcode(String(value))}
            />
          </div>
          <div className="col-span-5">         
            <TextInput
              label="Nama Produk Rakitan"
              value={name}
              onChange={(v) => setName(String(v))}
            />
          </div>
        </div>  
      </Section>
            
      {/* MATERIAL & RAB */}
        <Section title="Bahan & Perhitungan RAB">
          <div className="col-span-3 max-w-[280px]">
            <AutoCompleteInput
              label="Satuan Hitung Harga"
              key={pricingUnit}
              mode="local"
              options={productUnits.map((u) => ({
                value: String(u.id),
                label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
              }))}
              value={pricingUnit}
              valueKey="value"
              labelKey="label"
              onChange={(val) => setPricingUnit(val as string)}
            />
          </div>
          <div className="space-y-3">

          {/* HEADER */}
          <div className="grid grid-cols-12 gap-3 text-sm font-semibold text-slate-600">
            <div className="col-span-4">Item Bahan</div>
            <div className="col-span-2">Koefisien</div>
            <div className="col-span-2">Satuan</div>
            <div className="col-span-2">Harga Satuan</div>
            <div className="col-span-1 text-right">Total</div>
            <div className="col-span-1"></div>
          </div>

          {/* ROWS */}
          {materials.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-12 gap-3 items-center"
            >
              {/* ITEM */}
                <div className="col-span-4">
                  <AutoCompleteInput
                    mode="local"
                    options={productOptions}
                    value={row.variant_id || row.product_id}
                    valueKey="id"
                    labelKey="label"
                    searchKeys={["label"]}
                    renderItem={(item) => (
                      <div>
                        {item.label}
                      </div>
                    )}
                    onChange={(val) => {
                      const selected = productOptions.find(p => p.id === val);

                      updateMaterial(idx, {
                        product_id: selected?.product_id ?? null,
                        variant_id: selected?.variant_id ?? null,
                        unit_name: selected?.unit_name ?? "",
                        unit_price: Number(selected?.unit_price || 0),
                      });
                    }}
                  />
                </div>

              {/* KOEF */}
              <div className="col-span-2">
                <TextInput
                  className="text-right"
                  value={
                    coefInputs[row.id] ??
                    Number(row.coefficient || 0).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  }
                  onChange={(v) => {
                    let val = String(v);

                    // simpan raw input ke UI state
                    setCoefInputs((prev) => ({
                      ...prev,
                      [row.id]: val,
                    }));

                    let clean = val.replace(",", ".");

                    if (!/^\d*\.?\d*$/.test(clean)) return;

                    const parts = clean.split(".");
                    if (parts[1]?.length > 2) return;

                    if (clean === "" || clean === ".") {
                      updateMaterial(idx, { coefficient: 0 });
                      return;
                    }

                    const num = Number(clean);

                    // 🔥 update ke state utama
                    updateMaterial(idx, {
                      coefficient: !isNaN(num) ? num : 0,
                    });
                  }}
                  onBlur={() => {
                    setCoefInputs((prev) => {
                      const copy = { ...prev };
                      delete copy[row.id];
                      return copy;
                    });
                  }}
                />
              </div>

              {/* SATUAN */}
              <div className="col-span-2">
                <AutoCompleteInput
                  mode="local"
                  options={
                    productOptions
                      .find(p => p.id === (row.variant_id || row.product_id))
                      ?.units?.map((u: any) => ({
                        value: u.name,
                        label: `${u.name}`,
                        price: u.selling_price || u.price,
                      })) || []
                  }
                  value={row.unit_name}
                  valueKey="value"
                  labelKey="label"
                  onChange={(val) => {
                    const selectedProduct = productOptions.find(
                      p => p.id === (row.variant_id || row.product_id)
                    );

                    const selectedUnit = selectedProduct?.units?.find(
                      (u: any) => u.name === val
                    );

                    updateMaterial(idx, {
                      unit_name: val as string,
                      unit_price: Number(selectedUnit?.price || 0),
                    });
                  }}
                />
              </div>

              {/* HARGA */}
              <div className="col-span-2">
                <TextInput
                  value={Number(row.unit_price || 0).toLocaleString("id-ID")}
                  disabled
                  className="text-right font-semibold"
                />
              </div>

              {/* TOTAL */}
              <div className="col-span-2 flex items-center justify-between">
                <div className="ml-auto font-semibold tabular-nums">
                  {(row.coefficient * row.unit_price).toLocaleString("id-ID")}
                </div>

                <button
                  onClick={() => removeMaterial(idx)}
                  className="text-red-500 font-bold ml-2"
                >
                  ×
                </button>
              </div>
            </div>
          ))}

          {/* FOOTER */}
          <div className="grid grid-cols-12 gap-3 pt-3 border-t items-center">
            {/* TOMBOL TAMBAH */}
            <div className="col-span-4">
              <ActionButton variant="outline" onClick={addMaterial}>
                + Tambah Material
              </ActionButton>
            </div>

            <div className="col-span-4"></div>

            {/* LABEL */}
            <div className="col-span-2 text-right font-semibold">
              Sub Total Material (Rp)
            </div>

            {/* KOLOM TOTAL (DIPERPANJANG) */}
            <div className="col-span-2">
              <TextInput
                value={materials
                  .reduce(
                    (sum, r) => sum + r.coefficient * r.unit_price,
                    0
                  )
                  .toLocaleString("id-ID")}
                disabled
                className="text-right !font-semibold tabular-nums"
              />
            </div>
          </div>

        </div>
      </Section>

      {/* BIAYA PRODUKSI */}
      <Section title="Biaya Produksi & Keuntungan">
        <div className="space-y-4">

          <CostRowV2
            label="Overhead"
            base={materialSubtotal}
            value={overheadValue}
            type={overheadType}
            onValueChange={setOverheadValue}
            onTypeChange={setOverheadType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          <CostRowV2
            label="Jasa Produksi / Upah Kerja"
            base={materialSubtotal}
            value={laborValue}
            type={laborType}
            onValueChange={setLaborValue}
            onTypeChange={setLaborType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          <CostRowV2
            label="Keuntungan"
            base={materialSubtotal}
            value={profitValue}
            type={profitType}
            onValueChange={setProfitValue}
            onTypeChange={setProfitType}
            costInputs={costInputs}
            setCostInputs={setCostInputs}
          />

          {/* TOTAL */}
          <div className="grid grid-cols-4 gap-4 pt-4 border-t font-semibold items-center">
            <div className="col-span-3 text-right">
              Total Harga Produk
            </div>

            <div className="text-right text-lg font-bold tabular-nums">
              Rp {Number(totalPrice || 0).toLocaleString("id-ID")}
            </div>
          </div>
        </div>
      </Section>


      {/* MEDIA */}
      <Section title="Media & Referensi Visual">
        <UploadGalleryField
          label="Foto / Contoh Hasil Produksi"
          files={gallery}
          onChange={setGallery}
        />
      </Section>

      {/* DESKRIPSI */}
      <Section title="Deskripsi & Catatan Produksi">
        <TextAreaInput
          label="Deskripsi Singkat"
          value={shortDescription}
          onChange={setShortDescription}
        />
        <TextAreaInput
          label="Deskripsi Lengkap / Catatan Produksi"
          rows={10}
          value={description}
          onChange={setDescription}
        />
      </Section>

      <div className="flex justify-end">
        <ActionButton
          variant="primary"
          icon={Save}
          loading={loading}
          onClick={() => setConfirmOpen(true)}
        >
          Simpan Produk Rakitan
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi"
      >
        <p className="text-sm">
          Simpan produk rakitan sebagai template jasa produksi?
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <ActionButton
            variant="outline"
            onClick={() => setConfirmOpen(false)}
          >
            Batal
          </ActionButton>
          <ActionButton
            variant="primary"
            onClick={() => {
              setConfirmOpen(false);
              handleSubmit();
            }}
          >
            Ya, Simpan
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ================= UI ================= */

function Section({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-6 bg-white dark:bg-slate-900">
      {title && <h3 className="text-lg font-semibold">{title}</h3>}
      {children}
    </div>
  );
}

function CostRowV2({
  label,
  base,
  value,
  type,
  onValueChange,
  onTypeChange,
  costInputs,
  setCostInputs,
}: {
  label: string;
  base: number;
  value: number;
  type: "amount" | "percent";
  onValueChange: (v: number) => void;
  onTypeChange: (v: "amount" | "percent") => void;
  costInputs: Record<string, string>;
  setCostInputs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  const total =
    type === "percent" ? (base * value) / 100 : value;

  return (
    <div className="grid grid-cols-4 gap-4 items-center">
      {/* LABEL */}
      <div className="font-medium">{label}</div>

      {/* NILAI */}
<TextInput
  className="text-right tabular-nums"
  value={
    costInputs[label] !== undefined
      ? costInputs[label]
      : Number(value || 0).toLocaleString("id-ID")
  }
  onChange={(v) => {
    const raw = String(v).replace(/[^\d,]/g, "");

    const clean = raw.replace(/\./g, "").replace(",", ".");

    setCostInputs((prev) => ({
      ...prev,
      [label]: raw,
    }));

    onValueChange(Number(clean || 0));
  }}
  onBlur={() => {
    setCostInputs((prev) => ({
      ...prev,
      [label]: Number(value || 0).toLocaleString("id-ID"),
    }));
  }}
/>

      {/* TYPE */}
      <AutoCompleteInput
        mode="local"
        options={[
          { label: "Rp", value: "amount" },
          { label: "%", value: "percent" },
        ]}
        value={type}
        valueKey="value"
        labelKey="label"
        onChange={(val) => onTypeChange(val as any)}
      />

      {/* TOTAL AUTO */}
      <TextInput
        value={Number(total || 0).toLocaleString("id-ID")}
        disabled
        className="text-right font-semibold tabular-nums"
      />
    </div>
  );
}
