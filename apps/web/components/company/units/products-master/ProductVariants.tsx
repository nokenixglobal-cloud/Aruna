//===============================================================================
// D:\aruna\apps\web\components\company\units\products-master\ProductVariants.tsx
// SUPER ULTRA PREMIUM V2
//===============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  ArrowLeft,
  Plus,
  Save,
  Layers3,
  Boxes,
  Wallet,
  AlertTriangle,
  Trash2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import StatusPill from "@/components/ui/common/StatusPill";
import ProductGallery from "@/components/public/product/ProductGallery";

/* ====================================================== */

interface Props {
  unitId: string;
  productId: string;
  basePath: string;
  apiEndpoint: string;
}

type Variant = {
  id?: string;
  name?: string;
  sku?: string;
  price?: string;
  stock?: string;

  attributes?: {
    warna?: string;
    ukuran?: string;
    dimensi?: string;
  };

  units?: {
    unit_id?: string;
    conversion?: number | string;
    sku?: string;
    barcode?: string;
    cost_price?: number | string;
    price?: number | string;
    is_base?: boolean;
  }[];
};

/* ====================================================== */

export default function ProductVariants({
  unitId,
  productId,
  basePath,
  apiEndpoint,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [useMultiUnit, setUseMultiUnit] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [variants, setVariants] = useState<Variant[]>([
    {
      price: "",
      stock: "0",
      attributes: {},
    },
  ]);

  /* ================= LOAD PRODUCT ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${apiEndpoint}/${productId}?unit_uuid=${unitId}`,
          {
            credentials: "include",
          }
        );

        const json = await res.json();
        const data = json?.data || null;

        setProduct(data);

        if (data?.variants?.length) {
          setVariants(
            data.variants.map((v: any) => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              price: String(v.price || ""),
              stock: String(v.stock || "0"),
              attributes: v.attributes || {},
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [productId, unitId, apiEndpoint]);

  /* ================= CALC ================= */

  const totalVariant = variants.length;

  const totalStock = useMemo(() => {
    return variants.reduce(
      (sum, x) => sum + Number(x.stock || 0),
      0
    );
  }, [variants]);

  const prices = variants
    .map((x) => Number(x.price || 0))
    .filter((x) => x > 0);

  const minPrice = prices.length
    ? Math.min(...prices)
    : 0;

  const maxPrice = prices.length
    ? Math.max(...prices)
    : 0;

  const incomplete = variants.filter(
    (v) => !v.name || !v.price
  ).length;

  /* ================= HANDLER ================= */

  const setField = (
    i: number,
    key: keyof Variant,
    val: any
  ) => {
    setVariants((prev) =>
      prev.map((x, idx) =>
        idx === i ? { ...x, [key]: val } : x
      )
    );
  };

  const setAttr = (
    i: number,
    key: string,
    val: string
  ) => {
    setVariants((prev) =>
      prev.map((x, idx) =>
        idx === i
          ? {
              ...x,
              attributes: {
                ...x.attributes,
                [key]: val,
              },
            }
          : x
      )
    );
  };

  const addRow = () => {
    setVariants((prev) => [
      ...prev,
      {
        price: "",
        stock: "0",
        attributes: {},
      },
    ]);
  };

  const removeRow = (i: number) => {
    if (variants.length === 1) return;
    setVariants((prev) =>
      prev.filter((_, idx) => idx !== i)
    );
  };

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      variants: variants.map((v) => ({
        id: v.id,
        name: v.name,
        sku: v.sku,
        price: Number(v.price || 0),
        stock: Number(v.stock || 0),
        attributes: v.attributes,
      })),
    };

    const res = await fetch(
      `${apiEndpoint}/${productId}/variants/bulk`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    setSaving(false);

    if (!res.ok) {
      alert("Gagal simpan variant");
      return;
    }

    router.push(`${basePath}/products`);
  };

  /* ================= VIEW ================= */

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="px-3 pb-28 space-y-6">
      <PageHeader
        title="Variant Produk"
        subtitle="Kelola turunan produk secara premium"
        icon={<Layers3 size={24} />}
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

      {/* SUMMARY */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          icon={Boxes}
          label="Total Variant"
          value={String(totalVariant)}
        />
        <SummaryCard
          icon={Package}
          label="Total Stock"
          value={totalStock.toLocaleString("id-ID")}
        />
        <SummaryCard
          icon={Wallet}
          label="Harga Range"
          value={`Rp ${minPrice.toLocaleString(
            "id-ID"
          )} - ${maxPrice.toLocaleString("id-ID")}`}
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Belum Lengkap"
          value={String(incomplete)}
        />
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT */}
        <GlassCard className="p-5 xl:col-span-2 space-y-5">
          <h3 className="font-semibold">
            Produk Induk
          </h3>

          <div className="grid md:grid-cols-2 gap-5">
            <ProductGallery
              product={product}
              fileBase={
                process.env
                  .NEXT_PUBLIC_FILE_URL || ""
              }
            />

            <div className="space-y-3">
              <div className="text-xl font-bold">
                {product?.name}
              </div>

              <div className="text-sm text-muted-foreground">
                SKU: {product?.sku || "-"}
              </div>

              <div className="text-sm text-muted-foreground">
                Brand:{" "}
                {product?.brand_name || "-"}
              </div>

              <div className="text-sm text-muted-foreground">
                Supplier:{" "}
                {product?.supplier_name || "-"}
              </div>

              <div className="pt-3">
                <StatusPill
                  label={product?.price_mode}
                  color="blue"
                />
              </div>
            </div>
          </div>

          {/* VARIANT FORM */}
          <div className="pt-4 border-t space-y-4">
            <h3 className="font-semibold">
              Form Variant
            </h3>

            {variants.map((v, i) => (
              <div
                key={i}
                className="rounded-2xl border p-4 space-y-4"
              >
                
                <div className="flex justify-between">
                  <div className="font-semibold">
                    Variant #{i + 1}
                  </div>
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon={Trash2}
                    onClick={() =>
                      removeRow(i)
                    }
                  >
                    Hapus
                  </ActionButton>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <TextInput
                    label="Nama"
                    value={v.name || ""}
                    onChange={(val) =>
                      setField(
                        i,
                        "name",
                        val
                      )
                    }
                  />

                  <TextInput
                    label="SKU"
                    value={v.sku || ""}
                    onChange={(val) =>
                      setField(
                        i,
                        "sku",
                        val
                      )
                    }
                  />

                  <TextInput
                    label="Harga"
                    value={v.price || ""}
                    onChange={(val) =>
                      setField(
                        i,
                        "price",
                        val
                      )
                    }
                  />
                </div>

                <div className="grid md:grid-cols-4 gap-4">
                  <TextInput
                    label="Stock"
                    value={v.stock || ""}
                    onChange={(val) =>
                      setField(
                        i,
                        "stock",
                        val
                      )
                    }
                  />

                  <TextInput
                    label="Warna"
                    value={
                      v.attributes
                        ?.warna || ""
                    }
                    onChange={(val) =>
                      setAttr(
                        i,
                        "warna",
                        String(val)
                      )
                    }
                  />

                  <TextInput
                    label="Ukuran"
                    value={
                      v.attributes
                        ?.ukuran || ""
                    }
                    onChange={(val) =>
                      setAttr(
                        i,
                        "ukuran",
                        String(val)
                      )
                    }
                  />

                  <TextInput
                    label="Dimensi"
                    value={
                      v.attributes
                        ?.dimensi || ""
                    }
                    onChange={(val) =>
                      setAttr(
                        i,
                        "dimensi",
                        String(val)
                      )
                    }
                  />
                  
                </div>
                
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!v.units?.length}
                      onChange={(e) => {
                        const checked = e.target.checked;

                        setVariants((prev) =>
                          prev.map((x, idx) =>
                            idx === i
                              ? {
                                  ...x,
                                  units: checked
                                    ? [
                                        {
                                          unit_id: "",
                                          conversion: 1,
                                          sku: "",
                                          barcode: "",
                                          cost_price: "",
                                          price: "",
                                          is_base: true,
                                        },
                                      ]
                                    : [],
                                }
                              : x
                          )
                        );
                      }}
                      className="mt-1 w-4 h-4 accent-amber-600"
                    />

                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-amber-800">
                        Gunakan Multi Satuan / Konversi
                      </p>

                      <p className="text-xs text-amber-700 leading-relaxed">
                        Variant ini dapat dijual dalam beberapa satuan seperti PCS, Pack,
                        Dus, Box, Roll dan lainnya.
                      </p>

                      <p className="text-xs text-amber-600 leading-relaxed">
                        Sistem akan menampilkan harga jual, modal, barcode, SKU dan
                        konversi per satuan.
                      </p>

                      <p className="text-xs font-medium text-amber-700">
                        Contoh: 1 Dus = 12 Pack • 1 Pack = 10 PCS
                      </p>
                    </div>
                  </label>
                </div>

                {!!v.units?.length && (
                  <div className="space-y-3 mt-3">
                    {v.units.map((u, ux) => (
                      <div
                        key={ux}
                        onDoubleClick={() => {
                          setVariants((prev) =>
                            prev.map((x, idx) =>
                              idx === i
                                ? {
                                    ...x,
                                    units: x.units?.filter(
                                      (_: any, rowIdx: number) =>
                                        rowIdx !== ux
                                    ),
                                  }
                                : x
                            )
                          );
                        }}
                        className="grid md:grid-cols-5 gap-3 border rounded-xl p-3 bg-slate-50 hover:border-red-300 hover:bg-red-50/40 transition cursor-pointer"
                        title="Double click untuk hapus row"
                      >
                        <TextInput
                          label="Unit"
                          value={u.unit_id || ""}
                        />

                        <TextInput
                          label="Konversi"
                          value={u.conversion || ""}
                        />

                        <TextInput
                          label="Modal"
                          value={u.cost_price || ""}
                        />

                        <TextInput
                          label="Jual"
                          value={u.price || ""}
                        />

                        <TextInput
                          label="Barcode"
                          value={u.barcode || ""}
                        />
                      </div>
                    ))}

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setVariants((prev) =>
                            prev.map((x, idx) =>
                              idx === i
                                ? {
                                    ...x,
                                    units: [
                                      ...(x.units || []),
                                      {
                                        unit_id: "",
                                        conversion: "",
                                        sku: "",
                                        barcode: "",
                                        cost_price: "",
                                        price: "",
                                        is_base: false,
                                      },
                                    ],
                                  }
                                : x
                            )
                          );
                        }}
                        className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-blue-600 transition"
                      >
                        <Plus size={15} />
                        Tambah Satuan
                      </button>
                    </div>
                  </div>
                )}

              </div>
            ))}

            <ActionButton
              variant="outline"
              icon={Plus}
              onClick={addRow}
            >
              Tambah Variant
            </ActionButton>
          </div>
        </GlassCard>


        {/* RIGHT */}
        <GlassCard className="p-5 space-y-5">
          <h3 className="font-semibold">
            Live Analysis
          </h3>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-muted-foreground">
              Status Product
            </div>
            <div className="text-lg font-bold mt-1">
              {product?.is_active
                ? "Aktif"
                : "Nonaktif"}
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-muted-foreground">
              Completion
            </div>
            <div className="text-lg font-bold mt-1">
              {Math.round(
                ((totalVariant -
                  incomplete) /
                  totalVariant) *
                  100 || 0
              )}
              %
            </div>
          </div>

          <div className="rounded-2xl border p-4 text-sm">
            {incomplete > 0
              ? "Masih ada variant belum lengkap."
              : "Semua variant siap disimpan."}
          </div>

          <div className="pt-6">
            <ActionButton
              fullWidth
              icon={Save}
              loading={saving}
              onClick={handleSave}
            >
              Simpan Semua
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}