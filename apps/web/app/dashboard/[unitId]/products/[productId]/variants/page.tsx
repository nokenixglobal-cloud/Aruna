//===========================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[kode]\products\[productId]\variants\page.tsx
//===========================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Package,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type Variant = {
  id?: string;
  sku?: string;
  name?: string;
  price: string;
  stock?: string;
  is_active?: boolean;
  attributes: Record<string, string>;
};

/* ================= PAGE ================= */

export default function ProductVariantsPage() {
  const router = useRouter();
  const { tenantId, productId } = useParams<{
    tenantId: string;
    productId: string;
  }>();

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ================= LOAD EXISTING ================= */

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${API}/api/products/${productId}/variants`,
          { credentials: "include" }
        );

        if (!res.ok) {
          throw new Error("Gagal memuat variant");
        }

        const json = await res.json();
        const data = json.data || [];

        if (data.length) {
          setVariants(
            data.map((v: any) => ({
              id: v.id,
              sku: v.sku,
              name: v.name,
              price: String(v.price),
              stock: String(v.stock ?? 0),
              is_active: v.is_active,
              attributes: v.attributes || {},
            }))
          );
        } else {
          // default satu variant
          setVariants([
            {
              price: "",
              stock: "0",
              is_active: true,
              attributes: {},
            },
          ]);
        }
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [API, productId]);

  /* ================= HANDLERS ================= */

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        price: "",
        stock: "0",
        is_active: true,
        attributes: {},
      },
    ]);
  };

  const removeVariant = (index: number) => {
    if (variants.length === 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const updateVariant = (
    index: number,
    key: keyof Variant,
    value: any
  ) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === index ? { ...v, [key]: value } : v
      )
    );
  };

  const updateAttribute = (
    index: number,
    attrKey: string,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === index
          ? {
              ...v,
              attributes: {
                ...v.attributes,
                [attrKey]: value,
              },
            }
          : v
      )
    );
  };

  /* ================= SAVE ================= */

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      product_id: productId,
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku || null,
        name: v.name || null,
        price: Number((v.price || "0").replace(/\D/g, "")),
        stock: Number(v.stock || 0),
        is_active: v.is_active ?? true,
        attributes: v.attributes,
      })),
    };

    const res = await fetch(
      `${API}/api/products/${productId}/variants/bulk`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      }
    );

    setSaving(false);

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Gagal menyimpan variant");
      return;
    }

    router.push(`/seller/${tenantId}/products`);
  };

  /* ================= STATE VIEW ================= */

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-500">
        Memuat variant produk...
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
        title="Variant & Harga Produk"
        subtitle="Langkah 2 — Atur kombinasi & harga"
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

      <div className="space-y-6">
        {variants.map((variant, index) => (
          <VariantCard
            key={index}
            index={index}
            variant={variant}
            onChange={updateVariant}
            onAttrChange={updateAttribute}
            onRemove={removeVariant}
            disableRemove={variants.length === 1}
          />
        ))}
      </div>

      <div className="flex justify-between items-center">
        <ActionButton
          variant="outline"
          icon={Plus}
          onClick={addVariant}
        >
          Tambah Variant
        </ActionButton>

        <ActionButton
          variant="primary"
          icon={Save}
          loading={saving}
          onClick={() => setConfirmOpen(true)}
        >
          Simpan Semua Variant
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi Simpan Variant"
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Simpan seluruh variant & harga produk?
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

/* ================= CARD ================= */

function VariantCard({
  index,
  variant,
  onChange,
  onAttrChange,
  onRemove,
  disableRemove,
}: {
  index: number;
  variant: Variant;
  onChange: (index: number, key: keyof Variant, value: any) => void;
  onAttrChange: (index: number, key: string, value: string) => void;
  onRemove: (index: number) => void;
  disableRemove: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">
          Variant #{index + 1}
        </h3>
        <ActionButton
          variant="ghost"
          icon={Trash2}
          disabled={disableRemove}
          onClick={() => onRemove(index)}
        >
          Hapus
        </ActionButton>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <TextInput
          label="Nama Variant"
          value={variant.name || ""}
          onChange={(v) => onChange(index, "name", v)}
        />
        <TextInput
          label="SKU Variant"
          value={variant.sku || ""}
          onChange={(v) => onChange(index, "sku", v)}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <TextInput
          label="Harga"
          inputMode="numeric"
          value={variant.price}
          onChange={(v) =>
            onChange(
              index,
              "price",
              (v as string)
                .replace(/\D/g, "")
                .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
            )
          }
        />
        <TextInput
          label="Stok"
          type="number"
          value={variant.stock || "0"}
          onChange={(v) => onChange(index, "stock", v)}
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <TextInput
          label="Warna"
          value={variant.attributes.warna || ""}
          onChange={(v) =>
            onAttrChange(index, "warna", v as string)
          }
        />
        <TextInput
          label="Ukuran"
          value={variant.attributes.ukuran || ""}
          onChange={(v) =>
            onAttrChange(index, "ukuran", v as string)
          }
        />
        <TextInput
          label="Dimensi"
          value={variant.attributes.dimensi || ""}
          onChange={(v) =>
            onAttrChange(index, "dimensi", v as string)
          }
        />
      </div>
    </div>
  );
}
