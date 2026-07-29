//=======================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[kode]\products\[productId]\edit\page.tsx
//=======================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Package, ArrowLeft, Save, ArrowRight } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type ProductType = {
  id: string;
  name: string;
  behavior?: {
    uses_stock?: boolean;
    uses_variant?: boolean;
  };
};

type ProductCategory = {
  id: string;
  name: string;
  product_type_id: string;
};

type Product = {
  id: string;
  name: string;
  sku?: string;
  product_type_id: string;
  product_category_id?: string;
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  is_unlimited_stock: boolean;
  is_active: boolean;
  is_published: boolean;
  short_description?: string;
  description?: string;
  video_url?: string;
};

/* ================= PAGE ================= */

export default function EditProductPage() {
  const router = useRouter();
  const { tenantId, productId } = useParams<{
    tenantId: string;
    productId: string;
  }>();

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [product, setProduct] = useState<Product | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const [typeRes, catRes, prodRes] = await Promise.all([
          fetch(`${API}/api/marketplace/product-types`, {
            credentials: "include",
          }),
          fetch(`${API}/api/marketplace/categories`, {
            credentials: "include",
          }),
          fetch(`${API}/api/products/${productId}`, {
            credentials: "include",
          }),
        ]);

        if (!prodRes.ok) {
          throw new Error("Produk tidak ditemukan");
        }

        const typeRaw = typeRes.ok ? await typeRes.json() : [];
        const catRaw = catRes.ok ? await catRes.json() : [];
        const productData = await prodRes.json();

        // === SAMAKAN FORMAT DENGAN HALAMAN CREATE ===
        setProductTypes(
          typeRaw.map((t: any) => ({
            value: t.id,
            label: t.name ?? t.nama,
            id: t.id,
            behavior: t.behavior,
          }))
        );

        setCategories(
          catRaw.map((c: any) => ({
            value: c.id,
            label: c.name ?? c.nama,
            id: c.id,
            product_type_id: c.product_type_id,
          }))
        );

        setProduct(productData.data);
      } catch (err: any) {
        setError(err.message || "Gagal memuat data produk");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [API, productId]);


  /* ================= DERIVED ================= */

  const selectedType = useMemo(
    () => productTypes.find((t) => t.id === product?.product_type_id),
    [productTypes, product]
  );

  const behavior = selectedType?.behavior || {};

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.product_type_id === product?.product_type_id
      ),
    [categories, product]
  );

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!product) return;

    setSaving(true);

    const res = await fetch(`${API}/api/products/${productId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(product),
    });

    setSaving(false);

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Gagal menyimpan perubahan");
      return;
    }

    if (behavior.uses_variant) {
      router.push(`/seller/${tenantId}/products/${productId}/variants`);
    } else {
      router.back();
    }
  };

  /* ================= STATE VIEW ================= */

  if (
    loading ||
    !product ||
    productTypes.length === 0
  ) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm text-slate-500">
        Memuat data produk...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Edit Produk"
        subtitle="Perbarui informasi produk"
        icon={Package}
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

      <Section title="Informasi Produk">
        <div className="grid md:grid-cols-2 gap-4">
          <SelectDropdown
            label="Jenis Produk"
            items={productTypes}
            value={product.product_type_id}
            onChange={(v) =>
              setProduct({ ...product, product_type_id: v as string })
            }
          />

          <SelectDropdown
            label="Kategori Produk"
            items={filteredCategories}
            value={product.product_category_id || ""}
            onChange={(v) =>
              setProduct({ ...product, product_category_id: v as string })
            }
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <TextInput
            label="Nama Produk"
            value={product.name}
            onChange={(v) =>
              setProduct({ ...product, name: v as string })
            }
          />
          <TextInput
            label="SKU"
            value={product.sku || ""}
            onChange={(v) =>
              setProduct({ ...product, sku: v as string })
            }
          />
        </div>

        <TextAreaInput
          label="Deskripsi Lengkap"
          rows={12}
          value={product.description || ""}
          onChange={(v) =>
            setProduct({ ...product, description: v as string })
          }
        />

      </Section>

      <div className="flex justify-end gap-3">
        <ActionButton variant="outline" onClick={() => router.back()}>
          Batal
        </ActionButton>
        <ActionButton
          variant="primary"
          icon={behavior.uses_variant ? ArrowRight : Save}
          loading={saving}
          onClick={() => setConfirmOpen(true)}
        >
          Simpan Perubahan
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi"
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Simpan perubahan produk?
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
              handleSave();
            }}
          >
            Ya, Simpan
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ================= SECTION ================= */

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
