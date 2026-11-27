//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductSummary.tsx
//====================================================================================

"use client";

import {
  AlertCircle,
  CheckCircle2,
  Layers3,
  Package,
  Warehouse,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";

interface ProductSummaryData {
  total: number;
  draft: number;
  active: number;
  variant: number;
  lowStock: number;
}

interface ProductSummaryProps {
  summary: ProductSummaryData;
  productType: "SIMPLE" | "VARIANT";
}

export default function ProductSummary({
  summary,
  productType,
}: ProductSummaryProps) {
  const isVariant = productType === "VARIANT";

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      <div className="min-w-[260px] flex-1">
        <SummaryCard
          icon={Package}
          title={
            isVariant
              ? "Total Product Variant"
              : "Total Product Simple"
          }
          value={summary.total.toLocaleString("id-ID")}
          description={
            isVariant
              ? "Produk variant dalam katalog unit"
              : "Produk simple dalam katalog unit"
          }
          accent="primary"
        />
      </div>

      <div className="min-w-[220px] flex-1">
        <SummaryCard
          icon={CheckCircle2}
          title="Aktif"
          value={summary.active.toLocaleString("id-ID")}
          description="Siap digunakan"
          tone="success"
        />
      </div>

      <div className="min-w-[220px] flex-1">
        <SummaryCard
          icon={AlertCircle}
          title="Draft"
          value={summary.draft.toLocaleString("id-ID")}
          description="Perlu dilengkapi"
          tone="warning"
          highlight={summary.draft > 0}
        />
      </div>

      {isVariant && (
        <div className="min-w-[220px] flex-1">
          <SummaryCard
            icon={Layers3}
            title="Product Variant"
            value={summary.variant.toLocaleString("id-ID")}
            description="Produk dengan konfigurasi varian"
            tone="info"
          />
        </div>
      )}

      <div className="min-w-[220px] flex-1">
        <SummaryCard
          icon={Warehouse}
          title="Stok Rendah"
          value={summary.lowStock.toLocaleString("id-ID")}
          description="Di bawah minimum"
          tone="danger"
          highlight={summary.lowStock > 0}
        />
      </div>
    </div>
  );
}

