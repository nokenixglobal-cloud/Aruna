//===================================================================
// apps\web\shared\unit-features\inventory\stock-in\components\StockInCreate.tsx
//===================================================================

"use client";

import {
  useMemo,
  useState,
} from "react";
import {
  CalendarDays,
} from "lucide-react";
import { useRouter } from "next/navigation";

import type {
  StockInCreateProps,
  StockInFormItem,
  StockInWarehouse,
  StockInProductOption,
} from "../types/stock-in.types";

import StockInCreateHeader from "./StockInCreateHeader";
import StockInCreateForm from "./StockInCreateForm";
import StockInItemPicker from "./StockInItemPicker";
import StockInItemsTable from "./StockInItemsTable";

interface Props extends StockInCreateProps {
  warehouses: StockInWarehouse[];
  loadingWarehouses?: boolean;

  onSubmit: (
    payload: {
      reason: string;
      movement_date?: string;
      reference_number?: string;
      note?: string;
      items: {
        product_id: string;
        variant_id?: string | null;
        warehouse_id: string;
        quantity: number;
        unit_id?: string | null;
        cost_per_unit?: number | null;
        note?: string;
      }[];
    }
  ) => Promise<unknown>;

  submitting?: boolean;
}

export default function StockInCreate({
  mode,
  tenantId,
  unitUuid,
  backUrl,
  warehouses,
  loadingWarehouses = false,
  onSubmit,
  submitting = false,
}: Props) {
  const router = useRouter();

  // ============================================================
  // FORM STATE
  // ============================================================

  const [warehouseId, setWarehouseId] =
    useState("");

  const [reason, setReason] =
    useState("PURCHASE");

  const [movementDate, setMovementDate] =
    useState("");

  const [referenceNumber, setReferenceNumber] =
    useState("");

  const [note, setNote] =
    useState("");

  // ============================================================
  // ITEM STATE
  // ============================================================

  const [selectedProduct, setSelectedProduct] =
    useState<StockInProductOption | null>(null);

  const [items, setItems] =
    useState<StockInFormItem[]>([]);

  // ============================================================
  // ADD ITEM
  // ============================================================

  const addItem = () => {
    if (
      !selectedProduct ||
      !warehouseId
    ) {
      return;
    }

    const costPerUnit =
      Number(
        selectedProduct.cost_per_unit ??
          selectedProduct.cost_price ??
          0
      );

    setItems((current) => [
      ...current,
      {
        id: crypto.randomUUID(),

        product_id:
          selectedProduct.product_id ??
          selectedProduct.id.split(":")[0],

        variant_id:
          selectedProduct.variant_id ??
          null,

        unit_id:
          selectedProduct.unit_id ??
          selectedProduct.base_unit_id ??
          null,

        product_name:
          selectedProduct.name,

        /*
         * Barcode yang digunakan adalah
         * barcode SATUAN DASAR.
         */
        product_barcode:
          selectedProduct.unit_barcode ??
          selectedProduct.barcode ??
          null,

        variant_name:
          selectedProduct.variant_name ??
          null,

        variant_barcode:
          selectedProduct.variant_barcode ??
          null,

        /*
         * Satuan yang digunakan adalah
         * SATUAN DASAR.
         */
        unit_name:
          selectedProduct.unit_name ??
          null,

        unit_symbol:
          selectedProduct.unit_symbol ??
          null,

        unit_barcode:
          selectedProduct.unit_barcode ??
          selectedProduct.barcode ??
          null,

        warehouse_id:
          warehouseId,

        /*
         * Quantity awal 1.
         * Selanjutnya dapat diedit
         * langsung pada tabel.
         */
        quantity: 1,

        /*
         * Harga modal terakhir
         * SATUAN DASAR.
         */
        cost_per_unit:
          costPerUnit,

        total_cost:
          costPerUnit,

        note: undefined,
      },
    ]);

    setSelectedProduct(null);
  };

  // ============================================================
  // REMOVE ITEM
  // ============================================================

  const removeItem = (id: string) => {
    setItems((current) =>
      current.filter(
        (item) =>
          item.id !== id
      )
    );
  };

  // ============================================================
  // UPDATE QUANTITY
  // ============================================================

  const updateItemQuantity = (
    id: string,
    quantity: number
  ) => {
    const nextQuantity =
      Math.max(
        1,
        Number(quantity) || 0
      );

    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const costPerUnit =
          Number(
            item.cost_per_unit ?? 0
          );

        return {
          ...item,

          quantity:
            nextQuantity,

          total_cost:
            costPerUnit *
            nextQuantity,
        };
      })
    );
  };

  // ============================================================
  // UPDATE COST
  // ============================================================

  const updateItemCost = (
    id: string,
    costPerUnit: number
  ) => {
    const nextCost =
      Math.max(
        0,
        Number(costPerUnit) || 0
      );

    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const quantity =
          Number(
            item.quantity ?? 0
          );

        return {
          ...item,

          cost_per_unit:
            nextCost,

          total_cost:
            nextCost *
            quantity,
        };
      })
    );
  };

  // ============================================================
  // TOTAL
  // ============================================================

  const totalQuantity = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum +
          Number(
            item.quantity || 0
          ),
        0
      ),
    [items]
  );

  // ============================================================
  // REASON LABEL
  // ============================================================

  const reasonLabel = useMemo(() => {
    switch (reason) {
      case "RETURN":
        return "Retur";

      case "ADJUSTMENT":
        return "Penyesuaian";

      default:
        return "Pembelian";
    }
  }, [reason]);

  // ============================================================
  // WAREHOUSE NAME
  // ============================================================

  const warehouseName = useMemo(
    () =>
      warehouses.find(
        (warehouse) =>
          warehouse.id ===
          warehouseId
      )?.name,
    [warehouses, warehouseId]
  );

  // ============================================================
  // SAVE
  // ============================================================

  const handleSave = async () => {
    if (
      submitting ||
      !warehouseId ||
      items.length === 0
    ) {
      return;
    }

    await onSubmit({
      reason,

      movement_date:
        movementDate ||
        undefined,

      reference_number:
        referenceNumber.trim() ||
        undefined,

      note:
        note.trim() ||
        undefined,

      items: items.map(
        (item) => ({
          product_id:
            item.product_id,

          variant_id:
            item.variant_id ??
            null,

          warehouse_id:
            item.warehouse_id,

          quantity:
            Number(
              item.quantity
            ),

          unit_id:
            item.unit_id ??
            null,

          cost_per_unit:
            Number(
              item.cost_per_unit ??
                0
            ),

          note:
            item.note,
        })
      ),
    });

    router.push(
      backUrl ||
        window.location.pathname.replace(
          "/create",
          ""
        )
    );
  };

  // ============================================================
  // BACK
  // ============================================================

  const handleBack = () => {
    if (backUrl) {
      router.push(backUrl);
      return;
    }

    router.back();
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-6 pb-32">
      {/* ======================================================
          HEADER & SUMMARY
      ====================================================== */}

      <StockInCreateHeader
        onBack={handleBack}
        disabled={submitting}
        totalItems={items.length}
        totalQuantity={totalQuantity}
        reasonLabel={reasonLabel}
        warehouseName={warehouseName}
      />

      {/* ======================================================
          INFORMATION
      ====================================================== */}

      <StockInCreateForm
        reason={reason}
        movementDate={movementDate}
        referenceNumber={referenceNumber}
        note={note}
        onReasonChange={setReason}
        onMovementDateChange={setMovementDate}
        onReferenceNumberChange={
          setReferenceNumber
        }
        onNoteChange={setNote}
      />

      {/* ======================================================
          ITEM PICKER
      ====================================================== */}

      <StockInItemPicker
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        items={items}
        warehouses={warehouses}
        loadingWarehouses={
          loadingWarehouses
        }
        selectedProduct={
          selectedProduct
        }
        warehouseId={warehouseId}
        onWarehouseChange={
          setWarehouseId
        }
        onProductChange={
          setSelectedProduct
        }
        onAdd={addItem}
      />

      {/* ======================================================
          ITEMS TABLE
      ====================================================== */}

      <StockInItemsTable
        items={items}
        totalQuantity={
          totalQuantity
        }
        onRemove={removeItem}
        onQuantityChange={
          updateItemQuantity
        }
        onCostChange={
          updateItemCost
        }
        submitting={
          submitting
        }
        disabled={
          !warehouseId ||
          items.length === 0
        }
        onCancel={handleBack}
        onSave={handleSave}
      />

      {/* ======================================================
          INFORMATION / VALIDATION
      ====================================================== */}

      <div
        className="
          flex
          items-start
          gap-3
          rounded-2xl
          border
          border-blue-200/60
          bg-blue-50/50
          p-4
          dark:border-blue-900/50
          dark:bg-blue-950/20
        "
      >
        <CalendarDays
          size={18}
          className="
            mt-0.5
            shrink-0
            text-blue-600
            dark:text-blue-400
          "
        />

        <div>
          <p
            className="
              text-xs
              font-semibold
              text-blue-800
              dark:text-blue-300
            "
          >
            Periksa sebelum menyimpan
          </p>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-blue-900/70
              dark:text-blue-200/70
            "
          >
            Pastikan gudang, tanggal,
            sumber, referensi, harga
            modal, dan quantity sudah
            benar. Setelah disimpan,
            inventory akan langsung
            diperbarui oleh sistem.
          </p>
        </div>
      </div>
    </div>
  );
}

