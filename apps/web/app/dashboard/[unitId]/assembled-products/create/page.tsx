//============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\assembled-products\create\page.tsx
//============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Layers, ArrowLeft, Save, Wrench } from "lucide-react";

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

type MaterialRow = {
  id: string;
  stock_id: string | null;
  coefficient: number;
  unit_name: string;
  unit_price: number;
};

type CostType = "amount" | "percent";

/* ================= PAGE ================= */

export default function CreateAssembledProductPage() {
  const router = useRouter();
  const { kode } = useParams<{ kode: string }>();
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;  

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= MASTER ================= */

  const [configs, setConfigs] = useState<TenantProductConfig[]>([]);
  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);

  /* ================= FORM ================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");

  const [name, setName] = useState("");
  const [productionType, setProductionType] = useState("custom");
  const [baseUnit, setBaseUnit] = useState<string | undefined>(undefined);

  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [gallery, setGallery] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  
  const [materials, setMaterials] = useState<MaterialRow[]>([
    {
      id: crypto.randomUUID(),
      stock_id: null,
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
        stock_id: null,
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
  const [allTypes, setAllTypes] = useState<any[]>([]);

  const overheadCost = calcCost(materialSubtotal, overheadValue, overheadType);
  const laborCost = calcCost(materialSubtotal, laborValue, laborType);
  const profitCost = calcCost(materialSubtotal, profitValue, profitType);

  const totalPrice =
    materialSubtotal + overheadCost + laborCost + profitCost;
    
/* ================= DERIVED ================= */

const categories = useMemo(() => {
  if (!Array.isArray(configs)) return [];

  const map = new Map<string, { value: string; label: string }>();

  configs.forEach((c) => {
    if (c?.product_category_id && c?.product_category_name) {
      map.set(c.product_category_id, {
        value: c.product_category_id,
        label: c.product_category_name,
      });
    }
  });

  return Array.from(map.values());
}, [configs]);


// ✅ jenis mengikuti kategori + config
const productTypes = useMemo(() => {
  if (!categoryId) return [];

  const allowedTypeIds = new Set(
    configs.map((c) => c.product_type_id)
  );

  return allTypes
    .filter(
      (t: any) =>
        allowedTypeIds.has(t.id) &&
        String(t.product_category_id) === String(categoryId)
    )
    .map((t: any) => ({
      value: t.id,
      label: t.name,
    }));
}, [configs, categoryId, allTypes]);


/* ================= LOAD MASTER ================= */

const params = useParams();
const unitId = params?.unitId as string | undefined;

useEffect(() => {
  if (!tenantId || tenantId === "undefined" || !unitId) return;

  const load = async () => {
    try {
      const [configRes, typeRes, unitRes] = await Promise.all([
        // ================= CONFIG PRODUK =================
        fetch(
          `${API}/api/tenant/unit/${unitId}/product-configuration`,
          { credentials: "include", cache: "no-store" }
        ).then((res) => res.json()),

        // ================= TYPES =================
        fetch(
          `${API}/api/marketplace/product-types`,
          { credentials: "include", cache: "no-store" }
        ).then((res) => res.json()),

        // 🔥 LANGSUNG DARI CONFIG (SUDAH FULL DATA)
        fetch(
          `${API}/api/tenant/${tenantId}/units/${unitId}/product-units/configuration`,
          { credentials: "include", cache: "no-store" }
        ).then((res) => res.json()),
      ]);

      // ================= CONFIG PRODUK =================
      setConfigs(configRes?.data ?? []);

      // ================= TYPES =================
      setAllTypes(typeRes?.data ?? []);

      // ================= PRODUCT UNITS =================
      setProductUnits(
        (unitRes ?? []).map((u: any) => ({
          id: u.id,
          name: u.name,
          symbol: u.symbol,
        }))
      );

    } catch (err) {
      console.error("LOAD MASTER ERROR:", err);
      setConfigs([]);
      setAllTypes([]);
      setProductUnits([]);
    }
  };

  load();
}, [tenantId, unitId]);

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const payload = {
        product_category_id: categoryId || null,
        product_type_id: productTypeId,
        name,
        production_type: productionType,
        unit_id: baseUnit ?? null,
        short_description: shortDescription || null,
        description: description || null,
      };

      const res = await fetch(`${API}/api/assembled-products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      const result = await res.json();
      const assembledId = result.data?.id ?? result.id;

      for (const file of gallery) {
        const fd = new FormData();
        fd.append("file", file);

        await fetch(
          `${API}/api/upload/assembled-product-image?assembledProductId=${assembledId}`,
          {
            method: "POST",
            credentials: "include",
            body: fd,
          }
        );
      }

      router.back();
    } catch {
      alert("Gagal menyimpan produk rakitan");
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

      {/* KATEGORI & JENIS */}
      <Section title="Kategori & Jenis">
        <div className="grid md:grid-cols-2 gap-4">
          <SelectDropdown
            label="Kategori"
            items={categories}
            value={categoryId}
            onChange={(v) => {
              setCategoryId(v as string);
              setProductTypeId("");
            }}
          />

          <SelectDropdown
            label="Jenis Jasa / Produk"
            items={productTypes}
            value={productTypeId}
            disabled={!categoryId}
            onChange={(v) => setProductTypeId(v as string)}
          />
        </div>
      </Section>

      {/* IDENTITAS */}
      <Section title="Identitas Rakitan">
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300">
            <div className="flex items-start gap-3">
              <Wrench className="w-5 h-5 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Produk Rakitan (Custom Production)
                </p>
                <p className="text-xs opacity-80">
                  Digunakan sebagai template jasa • Harga & bahan dihitung
                  dinamis saat pemesanan
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <TextInput
              label="Nama Produk Rakitan"
              value={name}
              onChange={(v) => setName(String(v))}
            />

            <SelectDropdown
              label="Tipe Produksi"
              items={[
                { label: "Custom / Pesanan", value: "custom" },
                { label: "Semi Custom", value: "semi_custom" },
                { label: "Produksi Massal", value: "mass_production" },
              ]}
              value={productionType}
              onChange={(v) => setProductionType(v as string)}
            />

            <SelectDropdown
              label="Satuan Dasar Output"
              items={productUnits.map((u) => ({
                value: u.id,
                label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
              }))}
              value={baseUnit}
              onChange={(v) => setBaseUnit(v as string)}
            />
          </div>
        </div>
      </Section>
            
      {/* MATERIAL & RAB */}
      <Section title="Bahan & Perhitungan RAB">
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
                  fetchUrl={`${API}/api/tenant/${tenantId}/stocks`}
                  value={row.stock_id}
                  valueKey="id"
                  labelKey="name"
                  onChange={(val, data: any) =>
                    updateMaterial(idx, {
                      stock_id: val,
                      unit_name: data?.unit_name ?? "",
                      unit_price: data?.price ?? 0,
                    })
                  }
                />
              </div>

              {/* KOEF */}
              <div className="col-span-2">
                <TextInput
                  type="number"
                  value={row.coefficient}
                  onChange={(v) =>
                    updateMaterial(idx, { coefficient: Number(v) })
                  }
                />
              </div>

              {/* SATUAN */}
              <div className="col-span-2">
                <TextInput value={row.unit_name} disabled />
              </div>

              {/* HARGA */}
              <div className="col-span-2">
                <TextInput value={row.unit_price} disabled />
              </div>

              {/* TOTAL */}
              <div className="col-span-1 text-right font-medium">
                {(row.coefficient * row.unit_price).toLocaleString("id-ID")}
              </div>

              {/* HAPUS */}
              <div className="col-span-1 text-right">
                <button
                  onClick={() => removeMaterial(idx)}
                  className="text-red-500 font-bold"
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
          />

          <CostRowV2
            label="Jasa Produksi / Upah Kerja"
            base={materialSubtotal}
            value={laborValue}
            type={laborType}
            onValueChange={setLaborValue}
            onTypeChange={setLaborType}
          />

          <CostRowV2
            label="Keuntungan"
            base={materialSubtotal}
            value={profitValue}
            type={profitType}
            onValueChange={setProfitValue}
            onTypeChange={setProfitType}
          />

          {/* TOTAL */}
          <div className="grid grid-cols-4 gap-4 pt-4 border-t font-semibold">
            <div className="col-span-3 text-right">
              Total Harga Produk
            </div>
            <div>
              Rp {totalPrice.toLocaleString("id-ID")}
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
}: {
  label: string;
  base: number;
  value: number;
  type: "amount" | "percent";
  onValueChange: (v: number) => void;
  onTypeChange: (v: "amount" | "percent") => void;
}) {
  const total =
    type === "percent" ? (base * value) / 100 : value;

  return (
    <div className="grid grid-cols-4 gap-4 items-center">
      {/* LABEL */}
      <div className="font-medium">{label}</div>

      {/* NILAI */}
      <TextInput
        type="number"
        value={value}
        onChange={(v) => onValueChange(Number(v))}
      />

      {/* TYPE */}
      <SelectDropdown
        items={[
          { label: "Rp", value: "amount" },
          { label: "%", value: "percent" },
        ]}
        value={type}
        onChange={(v) => onTypeChange(v as any)}
      />

      {/* TOTAL AUTO */}
      <TextInput
        value={total}
        disabled
      />
    </div>
  );
}
