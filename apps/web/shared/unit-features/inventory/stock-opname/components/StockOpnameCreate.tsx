//======================================================================================
// apps\web\shared\unit-features\inventory\stock-opname\components\StockOpnameCreate.tsx
//======================================================================================

"use client";

import React, {
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  ClipboardCheck,
  Save,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import StockOpnameCreateHeader from "./StockOpnameCreateHeader";
import StockOpnameItemPicker from "./StockOpnameItemPicker";
import StockOpnameItemsTable from "./StockOpnameItemsTable";

import { useStockOpname } from "../hooks/useStockOpname";

import type {
  StockOpnameCreateProps,
  StockOpnameFormItem,
  StockOpnameProductOption,
} from "../types/stock-opname.types";

export default function StockOpnameCreate({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  backUrl,
  onSuccess,
}: StockOpnameCreateProps) {
  const router = useRouter();

  const {
    warehouses,
    loadingWarehouses,
    submitting,
    error,
    submit,
  } = useStockOpname({
    mode,
    tenantId,
    unitUuid,
    apiEndpoint,
    create: true,
    onSuccess,
  });

  const [warehouseId, setWarehouseId] =
    useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<StockOpnameProductOption | null>(
      null,
    );

  const [items, setItems] =
    useState<StockOpnameFormItem[]>([]);

  const [notes, setNotes] =
    useState("");

  const [opnameDate, setOpnameDate] =
    useState(() =>
      new Date()
        .toISOString()
        .slice(0, 10),
    );

  // =====================================================
  // SUMMARY
  // =====================================================

  const totalItems =
    items.length;

  const totalDifferenceItems =
    useMemo(
      () =>
        items.filter(
          (item) =>
            item.counted_qty !==
            item.system_qty,
        ).length,
      [items],
    );

  const totalMatchingItems =
    useMemo(
      () =>
        items.filter(
          (item) =>
            item.counted_qty ===
            item.system_qty,
        ).length,
      [items],
    );

  const totalDifference =
    useMemo(
      () =>
        items.reduce(
          (sum, item) =>
            sum +
            item.counted_qty -
            item.system_qty,
          0,
        ),
      [items],
    );

  // =====================================================
  // NAVIGATION
  // =====================================================

  const handleBack = () => {
    if (backUrl) {
      router.push(backUrl);
      return;
    }

    router.back();
  };

  // =====================================================
  // ITEM ACTIONS
  // =====================================================

  const handleAddItem = () => {
    if (
      !selectedProduct ||
      !warehouseId
    ) {
      return;
    }

    const productId =
      selectedProduct.product_id ||
      selectedProduct.id;

    const variantId =
      selectedProduct.variant_id ||
      null;

    const exists =
      items.some(
        (item) =>
          item.product_id ===
            productId &&
          (item.variant_id || null) ===
            variantId,
      );

    if (exists) {
      return;
    }

    const systemQty =
      Number(
        selectedProduct.stock_quantity ??
          0,
      );

    setItems((current) => [
      ...current,
      {
        id: `${productId}-${variantId || "base"}-${Date.now()}`,

        product_id:
          productId,

        variant_id:
          variantId,

        product_name:
          selectedProduct.name,

        product_barcode:
          selectedProduct.product_barcode ||
          selectedProduct.barcode ||
          null,

        variant_name:
          selectedProduct.variant_name ||
          null,

        variant_barcode:
          selectedProduct.variant_barcode ||
          null,

        unit_id:
          selectedProduct.unit_id ||
          selectedProduct.base_unit_id ||
          null,

        unit_name:
          selectedProduct.unit_name ||
          null,

        unit_symbol:
          selectedProduct.unit_symbol ||
          null,

        unit_barcode:
          selectedProduct.unit_barcode ||
          null,

        warehouse_id:
          warehouseId,

        system_qty:
          systemQty,

        counted_qty:
          systemQty,

        difference_qty:
          0,

        notes: "",
      },
    ]);

    setSelectedProduct(null);
  };

  const handleRemoveItem = (
    id: string,
  ) => {
    setItems((current) =>
      current.filter(
        (item) =>
          item.id !== id,
      ),
    );
  };

  const handleCountedQuantityChange = (
    id: string,
    quantity: number,
  ) => {
    const countedQty =
      Math.max(
        0,
        quantity,
      );

    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              counted_qty:
                countedQty,
              difference_qty:
                countedQty -
                item.system_qty,
            }
          : item,
      ),
    );
  };

  const handleNoteChange = (
    id: string,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              notes: value,
            }
          : item,
      ),
    );
  };

  // =====================================================
  // SAVE
  // =====================================================

  const canSave =
    !submitting &&
    Boolean(warehouseId) &&
    Boolean(opnameDate) &&
    items.length > 0;

  const handleSave = async () => {
    if (!canSave) {
      return;
    }

    const success =
      await submit({
        warehouse_id:
          warehouseId,

        opname_date:
          opnameDate,

        status: "draft",

        notes:
          notes.trim() ||
          undefined,

        items: items.map(
          (item) => ({
            product_id:
              item.product_id,

            variant_id:
              item.variant_id ||
              null,

            system_qty:
              item.system_qty,

            counted_qty:
              item.counted_qty,

            notes:
              item.notes?.trim() ||
              undefined,
          }),
        ),
      });

    if (success) {
      handleBack();
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="space-y-5">

      {/* =================================================
          HEADER
      ================================================= */}

      <StockOpnameCreateHeader
        totalItems={
          totalItems
        }
        totalDifference={
          totalDifference
        }
        onBack={
          handleBack
        }
      />

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <GlassCard
          className="
            border
            border-red-200
            bg-red-50
            p-4
          "
        >
          <p
            className="
              text-sm
              text-red-600
            "
          >
            {error}
          </p>
        </GlassCard>
      )}

      {/* =================================================
          ITEM PICKER
      ================================================= */}

				<StockOpnameItemPicker
					mode={mode}
					tenantId={tenantId}
					unitUuid={unitUuid}
					items={items}
					warehouses={warehouses}
					loadingWarehouses={loadingWarehouses}
					selectedProduct={selectedProduct}
					warehouseId={warehouseId}
					opnameDate={opnameDate}
					onWarehouseChange={setWarehouseId}
					onOpnameDateChange={setOpnameDate}
					onProductChange={setSelectedProduct}
					onAdd={handleAddItem}
				/>

      {/* =================================================
          ITEMS TABLE
      ================================================= */}

      <StockOpnameItemsTable
        items={items}
        onRemove={handleRemoveItem}
        onCountedQuantityChange={handleCountedQuantityChange}
        onNoteChange={handleNoteChange}
        submitting={submitting}
      />

      {/* =================================================
          INFORMATION
      ================================================= */}

      <GlassCard
        className="
          overflow-hidden
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-5
          shadow-[0_10px_35px_rgba(0,0,0,0.04)]
          sm:p-6
        "
      >
        <div
          className="
            mb-5
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-2xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <ClipboardCheck
              size={19}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">
            <h3
              className="
                text-base
                font-semibold
                text-[var(--fg)]
              "
            >
              Informasi Stock Opname
            </h3>

            <p
              className="
                mt-0.5
                text-sm
                text-[var(--text-soft)]
              "
            >
              Tentukan tanggal opname
              dan catatan untuk
              dokumen ini.
            </p>
          </div>
        </div>

        <div
          className="
            grid
            gap-5
            md:grid-cols-1
          "
        >
          <TextAreaInput
            label="Catatan"
            value={notes}
            onChange={setNotes}
            placeholder="Catatan stock opname..."
            rows={2}
          />
        </div>

        {/* =================================================
            SUMMARY
        ================================================= */}

        <div
          className="
            mt-5
            grid
            gap-3
            sm:grid-cols-3
          "
        >
          {/* TOTAL ITEM */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >
            <p
              className="
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
            >
              Total Item
            </p>

            <p
              className="
                mt-1
                text-2xl
                font-semibold
                text-[var(--fg)]
              "
            >
              {totalItems.toLocaleString(
                "id-ID",
              )}
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Produk diperiksa
            </p>
          </div>

          {/* ITEM SELISIH */}

          <div
            className="
              rounded-2xl
              border
              border-red-100
              bg-red-50/60
              p-4
            "
          >
            <p
              className="
                text-xs
                font-medium
                text-red-600
              "
            >
              Item Selisih
            </p>

            <p
              className="
                mt-1
                text-2xl
                font-semibold
                text-red-600
              "
            >
              {totalDifferenceItems.toLocaleString(
                "id-ID",
              )}
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-red-500
              "
            >
              Tidak sesuai sistem
            </p>
          </div>

          {/* ITEM SESUAI */}

          <div
            className="
              rounded-2xl
              border
              border-emerald-100
              bg-emerald-50/60
              p-4
            "
          >
            <p
              className="
                text-xs
                font-medium
                text-emerald-600
              "
            >
              Item Sesuai
            </p>

            <p
              className="
                mt-1
                text-2xl
                font-semibold
                text-emerald-600
              "
            >
              {totalMatchingItems.toLocaleString(
                "id-ID",
              )}
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-emerald-500
              "
            >
              Sesuai dengan sistem
            </p>
          </div>
        </div>
      </GlassCard>

      {/* =================================================
          STICKY ACTION
      ================================================= */}

      <StickyActionCard
        icon={
          <ClipboardCheck
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola Stock Opname"
        description={
          totalItems > 0
            ? `${totalItems} item telah diperiksa · ${totalDifferenceItems} item memiliki selisih · ${totalMatchingItems} item sesuai.`
            : "Tambahkan item terlebih dahulu sebelum menyimpan stock opname."
        }
        action={
          <>
            <ActionButton
              variant="outline"
              onClick={
                handleBack
              }
              disabled={
                submitting
              }
              size="sm"
              className="
                min-w-[90px]
                justify-center
              "
            >
              Batal
            </ActionButton>

            <ActionButton
              icon={Save}
              onClick={
                handleSave
              }
              disabled={
                !canSave
              }
              loading={
                submitting
              }
              size="sm"
              className="
                min-w-[170px]
                justify-center
              "
            >
              Simpan Stock Opname
            </ActionButton>
          </>
        }
      />

    </div>
  );
}