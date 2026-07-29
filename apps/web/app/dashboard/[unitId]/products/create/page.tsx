//=============================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[kode]\products\create\page.tsx
//=============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

type Brand = { id: string; name: string };

/* ================= PAGE ================= */

export default function CreateProductPage() {
  const router = useRouter();
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= MASTER ================= */

  const [configs, setConfigs] = useState<TenantProductConfig[]>([]);
  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categoriesMaster, setCategoriesMaster] = useState<any[]>([]);
  const [typesMaster, setTypesMaster] = useState<any[]>([]);
  /* ================= FORM ================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("baru");

  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [baseUnit, setBaseUnit] = useState<string | undefined>(undefined);

  const [useVariant, setUseVariant] = useState(false);

  const [costPrice, setCostPrice] = useState<number | string>("");
  const [price, setPrice] = useState<number | string>("");
  const [discount, setDiscount] = useState<number | string>("");

  const [stock, setStock] = useState<number | string>("");
  const [minStock, setMinStock] = useState<number | string>("");
  const [isUnlimitedStock, setIsUnlimitedStock] = useState(false);

  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");

  const [gallery, setGallery] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState("");

  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ================= DERIVED ================= */
  const categories = useMemo(() => {
    return categoriesMaster.map((c) => ({
      value: c.id,
      label: c.name,
    }));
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

  const formatRupiah = (val: string | number) => {
    const num = String(val).replace(/\D/g, "");
    return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const parseRupiah = (val: string) => {
    return val.replace(/\./g, "");
  };

  /* ================= LOAD MASTER ================= */

const { kode } = useParams<{ kode: string }>();

useEffect(() => {
  if (!kode) return;

  Promise.all([
    fetch(`${API}/api/marketplace/categories`, {
      credentials: "include",
      cache: "no-store",
    }).then((res) => res.json()),

    fetch(`${API}/api/marketplace/product-types`, {
      credentials: "include",
      cache: "no-store",
    }).then((res) => res.json()),

    fetch(`${API}/api/tenant/${kode}/product-units`, {
      credentials: "include",
      cache: "no-store",
    }).then((res) => res.json()),
  ]).then(([catRes, typeRes, unitRes]) => {
    setCategoriesMaster(catRes.data ?? catRes ?? []);
    setTypesMaster(typeRes.data ?? typeRes ?? []);
    setProductUnits(unitRes.data ?? unitRes ?? []);
  });

  fetch(`${API}/api/marketplace/brands`, {
    credentials: "include",
    cache: "no-store",
  })
    .then((res) => res.json())
    .then((res) => setBrands(res.data ?? []));
}, [kode]);


  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const payload = {
        tenant_id: tenantId,
        product_type_id: productTypeId,
        product_category_id: categoryId || null,
        name,
        brand_id: brand || null,
        sku: !useVariant ? sku || null : null,
        barcode: !useVariant ? barcode || null : null,
        unit_id: baseUnit ?? null,
        condition,
        use_variant: useVariant,

        price_mode: useVariant ? "VARIANT" : "SINGLE",
        cost_price: !useVariant ? Number(costPrice) || 0 : null,
        price: !useVariant ? Number(price) || 0 : null,
        discount: !useVariant ? Number(discount) || 0 : null,

        stock: !useVariant && !isUnlimitedStock ? Number(stock) || 0 : null,
        min_stock: !useVariant ? Number(minStock) || 0 : null,
        is_unlimited_stock: !useVariant ? isUnlimitedStock : true,

        supplier_name: supplierName || null,
        supplier_phone: supplierPhone || null,

        short_description: shortDescription || null,
        description: description || null,
        video_url: videoUrl || null,
      };

      const res = await fetch(`${API}/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      const result = await res.json();
      const productId = result.data?.id ?? result.id;

      for (const file of gallery) {
        const fd = new FormData();
        fd.append("file", file);

        await fetch(
          `${API}/api/upload/product-image?productId=${productId}`,
          {
            method: "POST",
            credentials: "include",
            body: fd,
          }
        );
      }

      router.back();
    } catch {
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
        icon={<Package size={22} />}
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
        {/* TOGGLE VARIAN */}
        <div
          className={`
            p-4 rounded-xl border transition-colors
            ${
              useVariant
                ? "border-red-300 bg-red-50 text-red-700 dark:border-red-600 dark:bg-red-900/30 dark:text-red-300"
                : "border-green-300 bg-green-50 text-green-700 dark:border-green-600 dark:bg-green-900/30 dark:text-green-300"
            }
          `}
        >
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={useVariant}
              onChange={(e) => setUseVariant(e.target.checked)}
              className="mt-1 w-5 h-5 accent-current"
            />

            <div>
              <p className="font-semibold">
                Gunakan Varian Produk
              </p>

              {!useVariant ? (
                <p className="text-xs opacity-80">
                  Produk sederhana • Harga & stok diatur di sini
                </p>
              ) : (
                <p className="text-xs opacity-80">
                  Produk dengan varian • Harga & stok diatur di halaman varian
                </p>
              )}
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
            fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/marketplace/brands`}
            value={brand || null}
            valueKey="id"
            labelKey="name"
            onChange={(val) => setBrand(val)}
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
              <TextInput label="SKU" value={sku} onChange={setSku} />
              <TextInput
                label="Barcode"
                value={barcode}
                onChange={(v) => setBarcode(String(v))}
              />
              <AutoCompleteInput
                label="Satuan Dasar"
                fetchUrl={`${API}/api/tenant/${tenantId}/product-units`}
                value={baseUnit ?? null}
                valueKey="id"
                labelKey="name"
                onChange={(val) => setBaseUnit(val)}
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
                value={formatRupiah(costPrice)}
                onChange={(v) => setCostPrice(parseRupiah(String(v)))}
              />

              <TextInput
                label="Harga Jual"
                value={formatRupiah(price)}
                onChange={(v) => setPrice(parseRupiah(String(v)))}
              />

              <TextInput
                label="Diskon (%)"
                type="number"
                value={discount}
                onChange={setDiscount}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <TextInput
                label="Stok"
                type="number"
                value={stock}
                onChange={setStock}
              />
              <TextInput
                label="Stok Minimal"
                type="number"
                value={minStock}
                onChange={setMinStock}
              />
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={isUnlimitedStock}
                  onChange={(e) =>
                    setIsUnlimitedStock(e.target.checked)
                  }
                />
                Stok Tidak Terbatas
              </label>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <TextInput
                label="Supplier"
                value={supplierName}
                onChange={setSupplierName}
              />
              <TextInput
                label="No. HP Supplier"
                value={supplierPhone}
                onChange={(v) => setSupplierPhone(String(v))}
              />
            </div>
          </div>
        </Section>
      )}

      {/* MEDIA */}
      <Section title="Media Produk">
        <UploadGalleryField
          label="Foto Produk"
          files={gallery}
          onChange={setGallery}
        />
        <TextInput
          label="Video URL"
          value={videoUrl}
          onChange={setVideoUrl}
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
