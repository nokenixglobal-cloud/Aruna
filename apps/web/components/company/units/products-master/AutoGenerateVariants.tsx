//===================================================================================
// D:\aruna\apps\web\components\company\units\products-master\AutoGenerateVariant.tsx
//===================================================================================

"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowLeft,
  Save,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

type Variant = {
  price: string;
  stock: string;
  attributes: Record<string, string>;
};

interface Props {
  unitId: string;
  productId: string;
  basePath: string;
  apiEndpoint: string;
}
/* ================= PAGE ================= */

export default function AutoGenerateVariants({
  unitId,
  productId,
  basePath,
  apiEndpoint,
}: Props) {

  if (!unitId || !productId) return null;
  const router = useRouter();

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  /* ================= ATTR INPUT ================= */

  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [dimensions, setDimensions] = useState("");

  /* ================= UI STATE ================= */

  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* ================= GENERATE ================= */

  const variants = useMemo<Variant[]>(() => {
    const colorArr = colors.split(",").map(v => v.trim()).filter(Boolean);
    const sizeArr = sizes.split(",").map(v => v.trim()).filter(Boolean);
    const dimArr = dimensions.split(",").map(v => v.trim()).filter(Boolean);

    const result: Variant[] = [];

    for (const c of colorArr.length ? colorArr : [""]) {
      for (const s of sizeArr.length ? sizeArr : [""]) {
        for (const d of dimArr.length ? dimArr : [""]) {
          result.push({
            price: "",
            stock: "0",
            attributes: {
              ...(c && { warna: c }),
              ...(s && { ukuran: s }),
              ...(d && { dimensi: d }),
            },
          });
        }
      }
    }

    return result;
  }, [colors, sizes, dimensions]);

  const tooManyVariants = variants.length > 100;

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!variants.length) return;
    setSaving(true);
    const payload = {
      product_id: productId,
      variants: variants.map(v => ({
        price: Number(v.price.replace(/\D/g, "")),
        stock: Number(v.stock || 0),
        is_active: true,
        attributes: v.attributes,
      })),
    };

    const res = await fetch(
      `${apiEndpoint}/${productId}/variants/bulk`,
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
      alert(err.message || "Gagal generate variant");
      return;
    }

    // Kembali ke halaman variants (lebih masuk akal)
    router.push(`${basePath}/products/${productId}/variants`);
  };

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Auto Generate Variant"
        subtitle="Buat kombinasi variant otomatis"
        icon={<Sparkles size={24} />}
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

      <Section title="Atribut Variant">
        <TextInput
          label="Warna"
          placeholder="Merah, Hitam, Biru"
          value={colors}
          onChange={(v) => setColors(String(v))}
        />
        <TextInput
          label="Ukuran"
          placeholder="S, M, L"
          value={sizes}
          onChange={(v) => setSizes(String(v))}
        />
        <TextInput
          label="Dimensi"
          placeholder="1x1x3, 1x2x3"
          value={dimensions}
          onChange={(v) => setDimensions(String(v))}
        />
      </Section>

      <Section title={`Preview Variant (${variants.length})`}>
        {variants.length === 0 && (
          <p className="text-sm text-slate-500">
            Masukkan minimal satu atribut untuk generate variant.
          </p>
        )}

        {tooManyVariants && (
          <div className="flex gap-2 items-center text-amber-500 text-sm mb-3">
            <AlertTriangle className="w-4 h-4" />
            Kombinasi terlalu banyak, pertimbangkan mengurangi atribut.
          </div>
        )}

        <div className="space-y-2 text-sm max-h-[300px] overflow-auto">
          {variants.map((v, i) => (
            <div
              key={i}
              className="flex justify-between border-b border-slate-200 dark:border-slate-700 py-2"
            >
              <span className="text-slate-600 dark:text-slate-400">
                {Object.values(v.attributes).join(" • ") || "Variant Default"}
              </span>
              <span className="text-slate-500">
                Harga & Stok
              </span>
            </div>
          ))}
        </div>
      </Section>

      <div className="flex justify-end">
        <ActionButton
          variant="primary"
          icon={Save}
          loading={saving}
          disabled={!variants.length || tooManyVariants}
          onClick={() => setConfirmOpen(true)}
        >
          Generate & Simpan Variant
        </ActionButton>
      </div>

      <BaseModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Konfirmasi Generate Variant"
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Generate <b>{variants.length}</b> variant dan simpan?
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
            Ya, Generate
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
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 bg-white dark:bg-slate-900">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}
