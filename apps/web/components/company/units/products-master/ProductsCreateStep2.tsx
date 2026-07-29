//===================================================================================
// D:\aruna\apps\web\components\company\units\products-master\ProductsCreateStep2.tsx
//===================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Package, ArrowLeft, Save, ArrowRight } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type ProductType = {
  id: string;
  code: string;
  name: string;
  behavior?: {
    uses_stock?: boolean;
    uses_variant?: boolean;
    uses_duration?: boolean;
  };
};

type ProductCategory = {
  id: string;
  name: string;
  product_type_id: string;
};

interface Props {
  unitId: string;
  productId: string; 
  basePath: string;
  apiEndpoint: string;
}

/* ================= PAGE ================= */
export default function CreateProductStep2({
  unitId,
  basePath,
  apiEndpoint,
}: Props) {

  if (!unitId) return null;
  const router = useRouter();
  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= MASTER DATA ================= */

  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  /* ================= FORM STATE ================= */

  const [productTypeId, setProductTypeId] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");

  const [stock, setStock] = useState("0");
  const [minStock, setMinStock] = useState("0");
  const [isUnlimitedStock, setIsUnlimitedStock] = useState(false);

  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [gallery, setGallery] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState("");

  const [isActive, setIsActive] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  /* ================= UI STATE ================= */

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ================= DERIVED ================= */

  const selectedType = useMemo(
    () => productTypes.find((t) => t.id === productTypeId),
    [productTypeId, productTypes]
  );

  const behavior = selectedType?.behavior || {};

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.product_type_id === productTypeId
      ),
    [categories, productTypeId]
  );

  /* ================= LOAD MASTER ================= */
  useEffect(() => {
    const loadMaster = async () => {
      const [typeRes, catRes] = await Promise.all([
        fetch(`${API}/api/marketplace/product-types`, {
          credentials: "include",
        }),
        fetch(`${API}/api/marketplace/categories`, {
          credentials: "include",
        }),
      ]);

      if (typeRes.ok) {
        const raw = await typeRes.json();
        setProductTypes(
          raw.map((t: any) => ({
            value: t.id,
            label: t.name ?? t.nama,
            id: t.id, // optional kalau masih dipakai
            behavior: t.behavior,
          }))
        );
      }

      if (catRes.ok) {
        const raw = await catRes.json();
        setCategories(
          raw.map((c: any) => ({
            value: c.id,
            label: c.name ?? c.nama,
            id: c.id,
            product_type_id: c.product_type_id,
          }))
        );
      }

    };

    loadMaster();
  }, []);

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    if (!name || !productTypeId) return;

    setLoading(true);

    const payload: any = {
      tenant_id: unitId,
      product_type_id: productTypeId,
      product_category_id: categoryId || null,
      name,
      sku: sku || null,
      short_description: shortDescription || null,
      description: description || null,
      price: behavior.uses_variant ? 0 : Number(price || 0),
      cost_price: behavior.uses_variant ? 0 : Number(costPrice || 0),
      stock: behavior.uses_stock ? Number(stock || 0) : 0,
      min_stock: behavior.uses_stock ? Number(minStock || 0) : 0,
      is_unlimited_stock: behavior.uses_stock
        ? isUnlimitedStock
        : true,
      is_active: isActive,
      is_published: isPublished,
      video_url: videoUrl || null,
    };

    const res = await fetch(`${apiEndpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Gagal menyimpan produk");
      return;
    }

    const created = await res.json();

    /* ===== UPLOAD FOTO (SETELAH PRODUK ADA) ===== */
    if (gallery.length > 0) {
      for (const file of gallery) {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch(
          `${API}/api/upload/product-image?productId=${created.id}`,
          {
            method: "POST",
            credentials: "include",
            body: formData,
          }
        );

        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          console.error("UPLOAD FOTO GAGAL:", errText);
          alert("Upload foto produk gagal");
          return; // STOP kalau ada 1 foto gagal
        }
      }
    }

    /* ===== VARIANT / BACK ===== */
    if (behavior.uses_variant) {
      router.push(`${basePath}/products/${created.id}/variants`);
      return;
    }

    router.push(`${basePath}/products`);
  };

  /* ================= RENDER ================= */
  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Tambah Produk"
        subtitle="Langkah 1 — Informasi Utama Produk"
        icon={<Package size={24} />}
        className="mt-3"        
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

      {/* BASIC */}
      <Section title="Informasi Produk">
        <div className="grid md:grid-cols-2 gap-4">
          <SelectDropdown
            label="Jenis Produk"
            items={productTypes}
            value={productTypeId}
            onChange={(v) => {
              setProductTypeId(v as string);
              setCategoryId("");
            }}
          />

          <SelectDropdown
            label="Kategori Produk"
            items={filteredCategories}
            value={categoryId}
            disabled={!productTypeId}
            onChange={(v) => setCategoryId(v as string)}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <TextInput 
            label="Nama Produk" 
            value={name} 
            onChange={(v) => setName(String(v))}
          />
          <TextInput 
            label="SKU" 
            value={sku} 
            onChange={(v) => setSku(String(v))}            
          />
        </div>

        <TextInput
          label="Deskripsi Singkat"
          value={shortDescription}
          onChange={(v) => setShortDescription(String(v))}               
        />

        <TextAreaInput
          label="Deskripsi Lengkap"
          rows={12}
          value={description}
          onChange={setDescription}
        />

      </Section>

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
          onChange={(v) => setVideoUrl(String(v))}           
        />
      </Section>



      {/* PRICE & STOCK */}
      <Section title="Harga & Stok">

        {/* ===== HARGA (HANYA JIKA TIDAK VARIANT) ===== */}
        {!behavior.uses_variant && (
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Harga Jual (Base)"
              value={price}
              inputMode="numeric"
              onChange={(v) =>
                setPrice(
                  (v as string).replace(/\D/g, "").replace(
                    /\B(?=(\d{3})+(?!\d))/g,
                    "."
                  )
                )
              }
            />

            <TextInput
              label="Harga Modal"
              value={costPrice}
              inputMode="numeric"
              onChange={(v) =>
                setCostPrice(
                  (v as string).replace(/\D/g, "").replace(
                    /\B(?=(\d{3})+(?!\d))/g,
                    "."
                  )
                )
              }
            />
          </div>
        )}

        {/* ===== INFO VARIANT ===== */}
        {behavior.uses_variant && (
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Produk ini menggunakan <strong>Variant</strong>.  
            Harga akan ditentukan pada masing-masing variant.
          </div>
        )}

        {/* ===== STOK ===== */}
        {behavior.uses_stock && (
          <div className="grid md:grid-cols-2 gap-4">
            <TextInput
              label="Stok"
              type="number"
              value={stock}
              onChange={(v) => setStock(String(v))}                    
            />
            <TextInput
              label="Minimal Stok"
              type="number"
              value={minStock}
              onChange={(v) => setMinStock(String(v))}                     
            />
          </div>
        )}
      </Section>

      {/* STATUS */}
      <Section title="Status Produk">
        <div className="flex flex-wrap gap-6 text-sm">
          {behavior.uses_stock && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isUnlimitedStock}
                onChange={(e) =>
                  setIsUnlimitedStock(e.target.checked)
                }
              />
              Stok Tidak Terbatas
            </label>
          )}

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Produk Aktif
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Tampilkan di Marketplace
          </label>
        </div>
      </Section>

      {/* ACTION */}
      <div className="flex justify-end gap-3">
        <ActionButton variant="outline" onClick={() => router.back()}>
          Batal
        </ActionButton>
        <ActionButton
          variant="primary"
          icon={behavior.uses_variant ? ArrowRight : Save}
          loading={loading}
          onClick={() => setConfirmOpen(true)}
        >
          {behavior.uses_variant ? "Simpan & Lanjut Variant" : "Simpan Produk"}
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi"
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Simpan produk dan lanjutkan proses?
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

/* ================= UI HELPER ================= */
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-6 bg-white dark:bg-slate-900">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}
