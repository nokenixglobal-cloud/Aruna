//==========================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledPreview.tsx
//==========================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Loader2, AlertTriangle } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SmartImage from "@/components/ui/common/SmartImage";

/* ================= TYPES ================= */

type Material = {
  id: string;
  product_id: string;
  variant_id?: string | null;
  quantity: number;
  cost_per_unit: number;
  unit_name: string;
  name?: string;
};

type Costing = {
  total_cost: number;
  margin_percent: number;
  estimated_price: number;

  overhead_cost?: number;
  labor_cost?: number;
  profit_cost?: number;
};

type Props = {
  assembledId: string;
  unitId: string;
};

const formatQty = (val: any) => {
  const num = Number(val || 0);

  return num.toLocaleString("id-ID", {
    minimumFractionDigits: 2, // 🔥 selalu 2 digit
    maximumFractionDigits: 2,
  });
};

/* ================= COMPONENT ================= */

export default function AssembledPreview({ assembledId, unitId, }: Props) {
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  useEffect(() => {
    if (!assembledId) return;

    setLoading(true);
fetch(
  `${API}/api/assembled-products/${assembledId}?unit_uuid=${unitId}`,
  {
    credentials: "include",
  }
)
      .then((r) => {
        if (!r.ok) throw new Error("Gagal load data");
        return r.json();
      })
      .then((res) => {
        const payload = res?.data?.data || {};
        payload.materials = payload.materials || res?.data?.materials || [];
        setData(payload);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [assembledId]);

  /* ================= STATES ================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm text-muted-foreground">
          Memuat detail produk…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <AlertTriangle className="w-10 h-10 text-red-500 mb-4" />
        <p className="text-sm mb-4">{error}</p>
        <ActionButton onClick={() => location.reload()}>
          Coba Lagi
        </ActionButton>
      </div>
    );
  }

  if (!data) return null;

  const materials: Material[] =
    data.materials ||
    [];
  const costing: Costing = data?.costing ?? {
    total_cost: data?.cost_estimate || 0,
    margin_percent: 0,
    estimated_price: data?.cost_estimate || 0,
  };

  const totalMaterial = materials.reduce(
    (s, m) => s + m.quantity * m.cost_per_unit,
    0
  );

  const isDraft = data.component_count === 0;

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-6 pb-24 space-y-6">

      {/* HEADER */}
      <PageHeader
        title="Preview Produk Rakitan"
        subtitle="Detail komposisi material & perhitungan harga"
        className="mt-4"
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

      {/* DRAFT BADGE */}
      {isDraft && (
        <div className="text-sm px-4 py-2 rounded-lg bg-amber-100 text-amber-700">
          Produk ini masih draft (belum memiliki komponen lengkap)
        </div>
      )}

      {/* ================= HEADER INFO ================= */}
      <Section>

        <div className="flex gap-6">

          {/* IMAGE */}
          <div className="w-48 h-48 relative rounded-xl overflow-hidden border">
            {data?.image_url ? (
              <SmartImage
                src={`${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${data.image_url}`}
                alt={data?.name || "Preview Produk"}
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src="/no-image.png"
                alt="No Image"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* INFO */}
          <div className="flex flex-col gap-2 flex-1">
            <h1 className="text-2xl font-bold">{data.name}</h1>

            <div className="text-sm text-gray-500">
              Satuan: {data.unit_name || "-"}
            </div>
              <div className="mt-4">
                <div className="text-xs text-gray-500">
                  Harga Jual
                  {data.pricing_unit_name
                    ? ` || ${data.pricing_unit_name}`
                    : ""}
                </div>
              <div className="text-2xl font-bold text-teal-600">
                Rp {Number(costing.estimated_price).toLocaleString("id-ID")}
              </div>

            {data.short_description && (
              <div className="text-sm text-gray-600 mt-2">
                {data.short_description}
              </div>
            )}              
            </div>
          </div>

        </div>

      </Section>

      {/* ================= MATERIAL ================= */}
      <Section title="Material / Komponen">
        {materials.length === 0 ? (
          <div className="text-sm text-gray-400 italic">
            Belum ada material
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Item</th>
                  <th className="text-right py-2">Qty</th>
                  <th className="text-center py-2">Units</th>
                  <th className="text-right py-2">Harga</th>
                  <th className="text-right py-2">Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {materials.map((row: any, i: number) => {
                  const subtotal =
                    Number(row.quantity || 0) *
                    Number(row.cost_per_unit || 0);

                  return (
                    <tr key={row.id || i} className="border-b">
                      <td className="py-2">
                        {i + 1}. {row.name || `Material #${i + 1}`}
                      </td>

                      <td className="py-2 text-right">
                        {formatQty(row.quantity)}
                      </td>

                      <td className="py-2 text-center font-semibold">
                        {row.unit_name || "-"}
                      </td>

                      <td className="py-2 text-right">
                        Rp {Number(row.cost_per_unit || 0).toLocaleString("id-ID")}
                      </td>

                      <td className="py-2 text-right font-semibold">
                        Rp {subtotal.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  );
                })}

                <tr className="bg-slate-50 dark:bg-slate-800">
                  <td
                    colSpan={4}
                    className="py-3 font-semibold"
                  >
                    Total Material (A)
                  </td>

                  <td className="py-3 text-right font-bold">
                    Rp {Number(totalMaterial || 0).toLocaleString("id-ID")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* ================= COSTING ================= */}
      <Section title="Biaya Produksi & Keuntungan">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Item</th>
                <th className="text-right py-2">Nilai</th>
              </tr>
            </thead>

            <tbody>
              <tr className="border-b">
                <td className="py-2">Overhead</td>
                <td className="py-2 text-right font-semibold">
                  Rp {Number(costing.overhead_cost || 0).toLocaleString("id-ID")}
                </td>
              </tr>

              <tr className="border-b">
                <td className="py-2">Jasa Produksi / Upah Kerja</td>
                <td className="py-2 text-right font-semibold">
                  Rp {Number(costing.labor_cost || 0).toLocaleString("id-ID")}
                </td>
              </tr>

              <tr className="border-b">
                <td className="py-2">Keuntungan</td>
                <td className="py-2 text-right font-semibold">
                  Rp {Number(costing.profit_cost || 0).toLocaleString("id-ID")}
                </td>
              </tr>

              <tr className="border-b bg-slate-50 dark:bg-slate-800">
                <td className="py-2 font-semibold">
                  Total Biaya Produksi & Keuntungan (B)
                </td>
                <td className="py-2 text-right font-bold">
                  Rp {Number(
                    (costing.overhead_cost || 0) +
                    (costing.labor_cost || 0) +
                    (costing.profit_cost || 0)
                  ).toLocaleString("id-ID")}
                </td>
              </tr>

              <tr className="bg-emerald-50 dark:bg-emerald-900/20">
                <td className="py-3 font-semibold text-base">
                  Harga Jual (A + B)
                </td>
                <td className="py-3 text-right font-bold text-emerald-600 text-base">
                  Rp {Number(costing.estimated_price || 0).toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* ================= DESCRIPTION ================= */}
      {data?.description && (
        <Section title="Deskripsi Lengkap / Catatan Produksi">
          <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
            {data.description}
          </div>
        </Section>
      )}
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
    <div className="border rounded-2xl p-5 bg-white dark:bg-zinc-900 space-y-4">
      {title && <div className="font-semibold text-lg">{title}</div>}
      {children}
    </div>
  );
}

function CostItem({
  label,
  value,
}: {
  label: string;
  value: any;
}) {
  return (
    <div className="flex justify-between border rounded-lg px-3 py-2">
      <span>{label}</span>
      <span className="font-semibold">
        {typeof value === "number"
          ? `Rp ${Number(value).toLocaleString("id-ID")}`
          : value}
      </span>
    </div>
  );
}