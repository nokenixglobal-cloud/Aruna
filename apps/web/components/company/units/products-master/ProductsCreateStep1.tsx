//===================================================================================
// D:\aruna\apps\web\components\company\units\products-master\ProductsCreateStep1.tsx
//===================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, ArrowLeft, Save } from "lucide-react";

import { useDashboardData } from "@/app/dashboard/DashboardDataContext";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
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
};

type Category = {
  id: string;
  name: string;
};

type ProductType = {
  id: string;
  name: string;
  product_category_id: string;
};

/* ================= PAGE ================= */
interface Props {
  unitId: string;
  basePath: string;
  apiEndpoint: string;
}

export default function ProductCreateStep1({
  unitId,
  basePath,
  apiEndpoint,
}: Props) {

  if (!unitId) return null;
  const router = useRouter();
  const { user } = useDashboardData();
  const tenantId =
    user?.tenant_id && user.tenant_id !== "undefined"
      ? user.tenant_id
      : null;

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  /* ================= MASTER ================= */

  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  const [categoriesMaster, setCategoriesMaster] = useState<Category[]>([]);
  const [typesMaster, setTypesMaster] = useState<ProductType[]>([]);
  /* ================= FORM ================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("baru");

  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [baseUnit, setBaseUnit] = useState<string | undefined>(undefined);
  type ProductMultiUnitRow = {
    temp_id: string;
    unit_id: string;
    conversion: number | string;
    sku: string;
    barcode: string;
    cost_price: number | string;
    price: number | string;
    is_base: boolean;
  };

  const [multiUnits, setMultiUnits] = useState<ProductMultiUnitRow[]>([]);  

  const [useVariant, setUseVariant] = useState(false);
  const [useMultiUnit, setUseMultiUnit] = useState(false);

  const [costPrice, setCostPrice] = useState<number | string>("");
  const [price, setPrice] = useState<number | string>("");
  const [discount, setDiscount] = useState<number | string>("");

  const [stock, setStock] = useState<number | string>("");
  const [minStock, setMinStock] = useState<number | string>("");

  const [warehouseId, setWarehouseId] = useState<string | undefined>(undefined);
  type SelectOption = { value: string; label: string };
  const [warehouseOptions, setWarehouseOptions] = useState<SelectOption[]>([]);

  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [gallery, setGallery] = useState<File[]>([]);

  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ================= DERIVED ================= */
  const categories = useMemo(() => {
    return Array.isArray(categoriesMaster)
      ? categoriesMaster.map((c: any) => ({
          value: c.id,
          label: c.name,
        }))
      : [];
  }, [categoriesMaster]);
  const productTypes = useMemo(() => {
    if (!categoryId) return [];
    return typesMaster
      .filter((t) => t.product_category_id === categoryId)
      .map((t) => ({
        value: t.id,
        label: t.name,
      }));
  }, [typesMaster, categoryId]);

  const unitOptions = useMemo(() => {
  return (productUnits || []).map((u: any) => ({
    value: u.id,
    label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
  }));
}, [productUnits]);

  const formatRupiah = (val: string | number) => {
    if (!val) return "";
    const num = String(val).replace(/\D/g, "");
    if (!num) return "";
    return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  const parseRupiah = (val: string) => {
    if (!val) return "";
    return val.replace(/\./g, "");
  };

/* ================= LOAD DATA FINAL (FULL FIX CLEAN & STABLE) ================= */
useEffect(() => {
  if (!unitId) return;
  const load = async () => {
    try {
      /* ================= 1. CONFIG CATEGORY & TYPE ================= */
        let configData: any[] = [];

        try {
          const res = await fetch(
            `${API}/tenant/unit/${unitId}/product-configuration`,
            { credentials: "include", cache: "no-store" }
          );

          const json = await res.json();
          configData = Array.isArray(json?.data) ? json.data : [];

          if (!configData.length && tenantId) {
            const res2 = await fetch(
              `${API}/tenant/${tenantId}/product-configuration`,
              { credentials: "include", cache: "no-store" }
            );

            const json2 = await res2.json();
            configData = Array.isArray(json2?.data) ? json2.data : [];
          }
        } catch (err) {
          console.error("CONFIG ERROR:", err);
        }
      /* ================= 2. MASTER CATEGORY & TYPE ================= */
      let allCategories: any[] = [];
      let allTypes: any[] = [];
      try {
        const [catRes, typeRes] = await Promise.all([
          fetch(
            `${API}/marketplace/product-categories/unit/${unitId}`,
            { credentials: "include", cache: "no-store" }
          ),
          fetch(
            `${API}/marketplace/product-types/unit/${unitId}`,
            { credentials: "include", cache: "no-store" }
          ),
        ]);
        const catJson = await catRes.json();
        const typeJson = await typeRes.json();
        allCategories = Array.isArray(catJson?.data) ? catJson.data : [];
        allTypes = Array.isArray(typeJson?.data) ? typeJson.data : [];
      } catch (err) {
        console.error("MASTER ERROR:", err);
      }
      /* ================= 3. FILTER CATEGORY & TYPE ================= */
      const allowedCategoryIds = new Set(
        configData.map((c: any) => String(c.product_category_id))
      );
      const allowedTypeIds = new Set(
        configData.map((c: any) => String(c.product_type_id))
      );
      const filteredCategories =
        allowedCategoryIds.size > 0
          ? allCategories.filter((c) =>
              allowedCategoryIds.has(String(c.id))
            )
          : allCategories;
      const filteredTypes =
        allowedTypeIds.size > 0
          ? allTypes.filter((t) =>
              allowedTypeIds.has(String(t.id))
            )
          : allTypes;
      setCategoriesMaster(
        Array.from(
          new Map(
            configData.map((x:any) => [
              x.product_category_id,
              {
                id: x.product_category_id,
                name: x.product_category_name,
              },
            ])
          ).values()
        )
      );

      setTypesMaster(
        configData.map((x:any) => ({
          id: x.product_type_id,
          name: x.product_type_name,
          product_category_id: x.product_category_id,
        }))
      );

  /* ================= CONFIG PRODUCT UNITS (FINAL FIX) ================= */
  let filteredUnits: any[] = [];
  try {
    const res = await fetch(
      `${API}/tenant/unit/${unitId}/product-units/configuration`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );
    const json = await res.json();
    const data = json?.data || json || [];
    filteredUnits = (Array.isArray(data) ? data : []).map((u:any) => ({
      id: String(u.product_unit_id), // ← kirim master id
      name:
        u.product_unit?.name ||
        u.name,
      symbol:
        u.product_unit?.symbol ||
        u.symbol ||
        null,
    }));
  } catch (err) {
    console.error("UNIT CONFIG ERROR:", err);
  }
  setProductUnits(filteredUnits);
      } catch (err) {
        console.error("LOAD ERROR:", err);
      }
    };
    load();
  }, [unitId, tenantId, API]);

  /* ================= LOAD WAREHOUSE ================= */  
useEffect(() => {
  if (!unitId) return;

  const loadWarehouse = async () => {
    try {
      const res = await fetch(
        `${API}/units/${unitId}/warehouses`,
        { credentials: "include" }
      );

      if (!res.ok) {
        throw new Error("Gagal fetch warehouse");
      }

      const json = await res.json();

      // ✅ handle 2 format response (array langsung / { data })
      const rawList = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
        ? json.data
        : [];

      // ✅ optional: filter aktif
      const list = rawList.filter((w: any) => w.is_active);

      setWarehouseOptions(
        list.map((w: any) => ({
          value: w.id,
          label: w.name,
        }))
      );
    } catch (err) {
      console.error("WAREHOUSE ERROR:", err);
      setWarehouseOptions([]); // fallback aman
    }
  };

  loadWarehouse();
}, [unitId, API]);

  /* ================= SUPPLIER ================= */
  const loadSuppliers = async () => {
    try {
      const res = await fetch(`${API}/companies/suppliers`, {
        credentials: "include",
      });

      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];

      setSuppliers(list);
    } catch (err) {
      console.error("SUPPLIER LOAD ERROR:", err);
    }
  };

  useEffect(() => {
    if (unitId) loadSuppliers();
  }, [unitId]);

  /* ================= MULTI SATUAN ================= */
  const addMultiUnitRow = () => {
    setMultiUnits((prev) => [
      ...prev,
      {
        temp_id: crypto.randomUUID(),
        unit_id: "",
        conversion: "",
        sku: "",
        barcode: "",
        cost_price: "",
        price: "",
        is_base: false,
      },
    ]);
  };

  const updateMultiUnitRow = (
    id: string,
    field: keyof ProductMultiUnitRow,
    value: any
  ) => {
    setMultiUnits((prev) =>
      prev.map((row) =>
        row.temp_id === id ? { ...row, [field]: value } : row
      )
    );
  };

  const removeMultiUnitRow = (id: string) => {
    setMultiUnits((prev) => prev.filter((x) => x.temp_id !== id));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    /* ---------- VALIDATION ---------- */
    if (!name.trim()) {
      return alert("Nama produk wajib diisi");
    }

    if (!productTypeId) {
      return alert("Jenis produk wajib dipilih");
    }

    if (!categoryId) {
      return alert("Kategori wajib dipilih");
    }

    if (!unitId) {
      return alert("Unit tidak valid");
    }

    if (!useVariant) {
      if (!baseUnit) {
        return alert("Satuan dasar wajib dipilih");
      }

      if (!warehouseId) {
        return alert("Gudang wajib dipilih");
      }

      if (
        price === "" ||
        Number(String(price).replace(/\./g, "").replace(",", ".")) <= 0
      ) {
        return alert("Harga jual wajib diisi");
      }

      if (stock === "") {
        return alert("Stok wajib diisi");
      }
    }
    setLoading(true);

    try {
      /* ---------- HELPERS ---------- */
      const toNumber = (val: any) => {
        if (val === "" || val === null || val === undefined) {
          return null;
        }

        return Number(
          String(val)
            .replace(/\./g, "")
            .replace(",", ".")
        );
      };

      /* ---------- PAYLOAD ---------- */
      const payload = {
        product_type_id: productTypeId,
        product_category_id: categoryId || null,
        name,
        brand_id: brand || null,
        base_unit_id: baseUnit || null,
        sku: sku || null,
        barcode: barcode || null,
        unit_uuid: unitId,
        condition,
        use_variant: useVariant,
        price_mode: useVariant ? "VARIANT" : "SINGLE",

        cost_price: !useVariant ? toNumber(costPrice) : null,
        price: !useVariant ? toNumber(price) : null,
        discount: !useVariant ? toNumber(discount) : 0,

        stock: !useVariant ? toNumber(stock) : 0,
        opening_stock: !useVariant ? toNumber(stock) : 0,
        min_stock: !useVariant ? toNumber(minStock) : 0,

        warehouse_id: warehouseId || null,
        supplier_uuid: supplierId || null,

        short_description: shortDescription || null,
        description: description || null,
        video_url: null,

        units: !useVariant
        ? useMultiUnit
          ? [
              {
                unit_id: baseUnit,
                conversion: 1,
                sku: sku || null,
                barcode: barcode || null,
                cost_price: toNumber(costPrice) || 0,
                price: toNumber(price) || 0,
                is_base: true,
              },

              ...multiUnits.map((row) => ({
                unit_id: row.unit_id,
                conversion: toNumber(row.conversion) || 1,
                sku: row.sku || null,
                barcode: row.barcode || null,
                cost_price: toNumber(row.cost_price) || 0,
                price: toNumber(row.price) || 0,
                is_base: false,
              })),
            ]
          : [
              {
                unit_id: baseUnit,
                conversion: 1,
                sku: sku || null,
                barcode: barcode || null,
                cost_price: toNumber(costPrice) || 0,
                price: toNumber(price) || 0,
                is_base: true,
              },
            ]
        : []
      };

      /* ---------- CREATE PRODUCT ---------- */
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("CREATE ERROR:", errText);
        throw new Error(errText);
      }

      const result = await res.json();

      const productId =
        result?.data?.id ??
        result?.id;

      if (!productId) {
        throw new Error("Product ID tidak ditemukan");
      }

      /* ---------- UPLOAD GALLERY ---------- */
      if (gallery?.length) {
        for (const file of gallery) {
          const fd = new FormData();
          fd.append("file", file);

          const uploadRes = await fetch(
            `${API}/upload/product-image?productId=${productId}`,
            {
              method: "POST",
              credentials: "include",
              body: fd,
            }
          );

          if (!uploadRes.ok) {
            const txt = await uploadRes.text();
            console.error("UPLOAD ERROR:", txt);
          }
        }
      }

      /* ---------- REDIRECT ---------- */
      router.push(`${basePath}/products`);
    } catch (err) {
      console.error("SUBMIT ERROR:", err);
      alert("Gagal menyimpan produk");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Tambah Produk"
        subtitle="Identitas & Struktur Produk"
        icon={<Package size={24} />}
        className="mt-3"  
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* KATEGORI & JENIS */}
      <Section title="Kategori & Jenis">
        <div className="grid md:grid-cols-2 gap-4">
          <AutoCompleteInput
            label="Kategori"
            mode="local"
            options={categoriesMaster}
            value={categoryId}
            valueKey="id"
            labelKey="name"
            onChange={(val) => {
              setCategoryId(String(val));
              setProductTypeId("");
            }}
          />

          <SelectDropdown
            label="Jenis Produk"
            items={productTypes}
            value={productTypeId}
            disabled={!categoryId}
            onChange={(v) => setProductTypeId(v as string)}
          />
        </div>
      </Section>

      {/* IDENTITAS */}
      <Section title="Identitas Produk">
        <div className="space-y-6">
          {/* PILIH TIPE PRODUK */}
          <div className="grid md:grid-cols-2 gap-4">

            {/* SIMPLE / SINGLE */}
            <label
              className={`
                p-4 rounded-xl border cursor-pointer transition-colors
                ${
                  !useVariant
                    ? "border-green-300 bg-green-50 text-green-700 dark:border-green-600 dark:bg-green-900/30 dark:text-green-300"
                    : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
                }
              `}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={!useVariant}
                  onChange={() => setUseVariant(false)}
                  className="mt-1 w-5 h-5 accent-current"
                />

                <div>
                  <p className="font-semibold">
                    Produk Simple / Single
                  </p>
                  <p className="text-xs opacity-80">
                    Harga & stok diatur langsung di halaman ini
                  </p>
                </div>
              </div>
            </label>

            {/* VARIANT */}
            <label
              className={`
                p-4 rounded-xl border cursor-pointer transition-colors
                ${
                  useVariant
                    ? "border-red-300 bg-red-50 text-red-700 dark:border-red-600 dark:bg-red-900/30 dark:text-red-300"
                    : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
                }
              `}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={useVariant}
                  onChange={() => setUseVariant(true)}
                  className="mt-1 w-5 h-5 accent-current"
                />

                <div>
                  <p className="font-semibold">
                    Produk Variant
                  </p>
                  <p className="text-xs opacity-80">
                    Harga & stok diatur di halaman varian produk
                  </p>
                </div>
              </div>
            </label>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
          <TextInput
            label="Nama Produk"
            value={name}
            onChange={(v) => setName(String(v))}
          />

          <AutoCompleteInput
            label="Brand Produk"
            fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/tenant/unit/${unitId}/brand-configuration`}
            value={brand || null}
            valueKey="brand_id"
            labelKey="name"
            onChange={(val) => setBrand(val as string)}
          />

            <SelectDropdown
              label="Kondisi"
              items={[
                { label: "Baru", value: "baru" },
                { label: "Bekas", value: "bekas" },
                { label: "Rekondisi", value: "rekondisi" },
              ]}
              value={condition}
              onChange={(v) => setCondition(v as string)}
            />
          </div>

          {!useVariant && (
            <div className="grid md:grid-cols-3 gap-4">
              <TextInput 
                label="SKU" 
                value={sku} 
                onChange={(v) => setSku(String(v))}                
              />
              <TextInput
                label="Barcode"
                value={barcode}
                onChange={(v) => setBarcode(String(v))}
              />
              <AutoCompleteInput
                label="Satuan Dasar"
                mode="local"
                options={productUnits}
                value={baseUnit || null}
                valueKey="id"
                labelKey="name"
                onChange={(val) => {
                  setBaseUnit(val as string);
                }}
              />
            </div>
          )}
    
        </div>
      </Section>

      {/* HARGA & STOK */}
      {!useVariant && (
        <Section title="Harga & Stok Produk">
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <TextInput
                label="Harga Modal"
                value={costPrice}
                placeholder="0,00"
                format="decimal2"
                inputMode="decimal"
                className="text-right"
                onChange={(v) => setCostPrice(String(v))}
              />

              <TextInput
                label="Harga Jual"
                value={price}
                placeholder="0,00"
                format="decimal2"
                inputMode="decimal"
                className="text-right"
                onChange={(v) => setPrice(String(v))}
              />

              <TextInput
                label="Diskon (%)"
                value={discount}
                placeholder="0,00"
                format="decimal2"
                inputMode="decimal"
                className="text-right"
                onChange={(v) => setDiscount(String(v))}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <TextInput
                label="Stok"
                value={stock}
                placeholder="0,00"
                format="decimal2"
                inputMode="decimal"
                className="text-right"
                onChange={(v) => setStock(String(v))}
              />

              <TextInput
                label="Stok Minimal"
                value={minStock}
                placeholder="0,00"
                format="decimal2"
                inputMode="decimal"
                className="text-right"
                onChange={(v) => setMinStock(String(v))}
              />
              <SelectDropdown
                label="Gudang"
                items={warehouseOptions}
                value={warehouseId}
                onChange={(v) => setWarehouseId(v as string)}
              />
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-700 dark:bg-amber-900/20">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={useMultiUnit}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setUseMultiUnit(checked);

                  if (checked && baseUnit) {
                    setMultiUnits([
                      {
                        temp_id: "base-row",
                        unit_id: baseUnit,
                        conversion: 1,
                        sku: sku || "",
                        barcode: barcode || "",
                        cost_price: costPrice || "",
                        price: price || "",
                        is_base: true,
                      },
                    ]);
                  }

                  if (!checked) {
                    setMultiUnits([]);
                  }
                }}
                className="mt-1 w-4 h-4 accent-amber-600"
              />

              <div className="space-y-1">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                  Gunakan Multi Satuan / Konversi
                </p>

                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  Aktifkan jika produk dijual dalam beberapa satuan berbeda
                  seperti Pcs, Pack, Dus, Karton, Box, Roll dan lainnya.
                </p>

                <p className="text-xs text-amber-600 dark:text-amber-500 leading-relaxed">
                  Sistem akan menampilkan kolom tambahan untuk mengatur
                  harga per satuan, barcode, SKU, serta nilai konversi
                  antar satuan.
                </p>

                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                  Contoh: 1 Dus = 12 Pack • 1 Pack = 10 PCS
                </p>
              </div>
            </label>
          </div>            
        </Section>
      )}


      {!useVariant && useMultiUnit && baseUnit && (
      <Section title="Multi Satuan / Konversi">
      <div className="space-y-4">

      {multiUnits.map((row, i) => (
      <div
      key={row.temp_id}
      className="grid md:grid-cols-6 gap-3 border rounded-xl p-4"
      >

      <AutoCompleteInput
        label="Unit"
        mode="local"
        options={productUnits}
        value={row.unit_id}
        valueKey="id"
        labelKey="name"
        onChange={(val) =>
          updateMultiUnitRow(row.temp_id, "unit_id", String(val))
        }
      />

      <TextInput
        label="Konversi"
        value={row.conversion}
        format="decimal2"
        inputMode="decimal"
        className="text-right"          
        onChange={(v) =>
        updateMultiUnitRow(row.temp_id, "conversion", v)}
      />

      <TextInput
        label="SKU"
        value={row.sku}
        onChange={(v) =>
        updateMultiUnitRow(row.temp_id, "sku", v)}
      />

      <TextInput
        label="Barcode"
        value={row.barcode}
        onChange={(v) =>
        updateMultiUnitRow(row.temp_id, "barcode", v)}
      />

      <TextInput
        label="Harga Modal"
        value={row.cost_price}
        format="decimal2"
        inputMode="decimal"
        className="text-right"        
        onChange={(v) =>
        updateMultiUnitRow(row.temp_id, "cost_price", v)}
      />

      <TextInput
        label="Harga Jual"
        value={row.price}
        format="decimal2"
        inputMode="decimal"
        className="text-right"         
        onChange={(v) =>
        updateMultiUnitRow(row.temp_id, "price", v)}
      />

      {i > 0 && (
      <div className="md:col-span-6 flex justify-end">
        <ActionButton
          variant="danger"
          onClick={() => removeMultiUnitRow(row.temp_id)}
        >
        Hapus
        </ActionButton>
      </div>
      )}

      </div>
      ))}

          <ActionButton
            variant="outline"
            onClick={addMultiUnitRow}
            >
            + Tambah Satuan
          </ActionButton>

          </div>
        </Section>
      )}






      {/* SUPPLIER */}
      <Section title="Data Supplier">
        <div className="grid md:grid-cols-4 gap-4">

          <div className="col-span-1">
            <SelectDropdown
              label="Supplier"
              items={[
                { value: "", label: "Tanpa Supplier" }, 
                ...suppliers.map((s: any) => ({
                  value: s.supplier_uuid,
                  label: `${s.name} (${s.type})`,
                })),
              ]}
              value={supplierId || ""}
              onChange={(v) => setSupplierId(v ? String(v) : null)}
            />
          </div>

          <div className="col-span-1">
            <TextInput
              label="No. HP Supplier"
              value={
                suppliers.find((s) => s.supplier_uuid === supplierId)?.phone || ""
              }
              disabled
            />
          </div>

          <div className="col-span-2">
            <TextInput
              label="Alamat Supplier"
              value={
                suppliers.find((s) => s.supplier_uuid === supplierId)?.address || ""
              }
              disabled
            />
          </div>

        </div>
      </Section>

      {/* MEDIA */}
      <Section title="Media Produk">
        <UploadGalleryField
          label="Foto Produk"
          files={gallery}
          onChange={setGallery}
        />
      </Section>

      {/* DESKRIPSI */}
      <Section title="Deskripsi Produk">
        <TextAreaInput
          label="Deskripsi Singkat"
          value={shortDescription}
          onChange={setShortDescription}
        />
        <TextAreaInput
          label="Deskripsi Lengkap"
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
          disabled={loading || !name || !productTypeId}
          onClick={() => setConfirmOpen(true)}
        >
          Simpan Produk
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi"
      >
        <p className="text-sm">
          Simpan produk dengan struktur yang telah diisi?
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
