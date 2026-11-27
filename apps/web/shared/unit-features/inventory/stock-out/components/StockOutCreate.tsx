"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";

import StockOutCreateHeader from "./StockOutCreateHeader";
import StockOutCreateForm from "./StockOutCreateForm";
import StockOutItemPicker from "./StockOutItemPicker";
import StockOutItemsTable from "./StockOutItemsTable";

import type {
  CreateStockOutPayload,
  StockOutCreateProps,
  StockOutFormItem,
  StockOutProductOption,
} from "../types/stock-out.types";

interface InternalProps extends StockOutCreateProps {
  warehouses: {
    id: string;
    name: string;
  }[];

  loadingWarehouses?: boolean;

  onSubmit: (
    payload: Omit<
      CreateStockOutPayload,
      "tenant_id" | "unit_uuid"
    >
  ) => Promise<unknown>;

  submitting?: boolean;
}

export default function StockOutCreate({
  mode,
  tenantId,
  unitUuid,
  backUrl,
  warehouses,
  loadingWarehouses = false,
  onSubmit,
  submitting = false,
}: InternalProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [movementDate, setMovementDate] =
    useState(
      new Date()
        .toISOString()
        .slice(0, 10)
    );

  const [reason, setReason] =
    useState("SALE");

  const [referenceNumber, setReferenceNumber] =
    useState("");

  const [note, setNote] =
    useState("");

  const [warehouseId, setWarehouseId] =
    useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<StockOutProductOption | null>(
      null
    );

  const [items, setItems] =
    useState<StockOutFormItem[]>([]);

  // ============================================================
  // SUMMARY
  // ============================================================

  const totalQuantity = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum +
          Number(item.quantity || 0),
        0
      ),
    [items]
  );

  const sourceLabel = useMemo(() => {
    switch (reason) {
      case "SALE":
        return "Penjualan";

      case "TRANSFER":
        return "Transfer";

      case "RETURN":
        return "Retur";

      case "ADJUSTMENT":
        return "Penyesuaian";

      case "DAMAGE":
        return "Barang Rusak";

      default:
        return reason || "-";
    }
  }, [reason]);

  const warehouseName = useMemo(
    () =>
      warehouses.find(
        (warehouse) =>
          warehouse.id ===
          warehouseId
      )?.name || "-",
    [warehouses, warehouseId]
  );

  // ============================================================
  // WAREHOUSE CHANGE
  // ============================================================

  const handleWarehouseChange = (
    value: string
  ) => {
    setWarehouseId(value);
    setSelectedProduct(null);
  };

  // ============================================================
  // PRODUCT SELECT
  // ============================================================

  const handleProductChange = (
    product: StockOutProductOption | null
  ) => {
    setSelectedProduct(product);
  };

  // ============================================================
  // ADD SELECTED PRODUCT
  // ============================================================

  const handleAddItem = () => {
    if (!selectedProduct) {
      return;
    }

    if (!warehouseId) {
      window.alert(
        "Pilih gudang terlebih dahulu."
      );
      return;
    }

    const productId =
      selectedProduct.product_id ||
      selectedProduct.id;

    const variantId =
      selectedProduct.variant_id ||
      null;

    const exists = items.some(
      (item) =>
        item.product_id ===
          productId &&
        (item.variant_id ||
          null) === variantId
    );

    if (exists) {
      window.alert(
        "Produk tersebut sudah ditambahkan."
      );
      return;
    }

    const availableQuantity =
      Number(
        selectedProduct.stock_quantity ??
          0
      );

    if (availableQuantity <= 0) {
      window.alert(
        "Stock produk tidak tersedia."
      );
      return;
    }

    const costPerUnit =
      Number(
        selectedProduct.cost_per_unit ??
          selectedProduct.cost_price ??
          0
      );

    const item: StockOutFormItem = {
      id: `${productId}-${variantId || "base"}-${Date.now()}`,

      product_id:
        productId,

      variant_id:
        variantId,

      unit_id:
        selectedProduct.unit_id ||
        selectedProduct.base_unit_id ||
        null,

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

      available_quantity:
        availableQuantity,

      quantity: 1,

      cost_per_unit:
        costPerUnit,

      total_cost:
        costPerUnit,

      note: "",
    };

    setItems((current) => [
      ...current,
      item,
    ]);

    // Setelah benar-benar ditambahkan,
    // baru kosongkan selection.
    setSelectedProduct(null);
  };

  // ============================================================
  // QUANTITY CHANGE
  // ============================================================

  const handleQuantityChange = (
    id: string,
    value: number
  ) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const quantity = Math.max(
          1,
          Number(value || 1)
        );

        return {
          ...item,
          quantity,
          total_cost:
            quantity *
            Number(
              item.cost_per_unit || 0
            ),
        };
      })
    );
  };

  // ============================================================
  // COST CHANGE
  // ============================================================

  const handleCostChange = (
    id: string,
    value: number
  ) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const cost = Math.max(
          0,
          Number(value || 0)
        );

        return {
          ...item,
          cost_per_unit: cost,
          total_cost:
            cost *
            Number(
              item.quantity || 0
            ),
        };
      })
    );
  };

  // ============================================================
  // REMOVE
  // ============================================================

  const handleRemove = (
    id: string
  ) => {
    setItems((current) =>
      current.filter(
        (item) => item.id !== id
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

    const listUrl =
      pathname.replace(
        /\/create\/?$/,
        ""
      );

    router.push(listUrl);
  };

  // ============================================================
  // SAVE
  // ============================================================

  const handleSave = async () => {
    if (submitting) {
      return;
    }

    if (!warehouseId) {
      window.alert(
        "Pilih gudang terlebih dahulu."
      );
      return;
    }

    if (items.length === 0) {
      window.alert(
        "Tambahkan minimal satu barang."
      );
      return;
    }

    const exceedsStock =
      items.some((item) => {
        if (
          item.available_quantity ===
            null ||
          item.available_quantity ===
            undefined
        ) {
          return false;
        }

        return (
          Number(item.quantity) >
          Number(
            item.available_quantity
          )
        );
      });

    if (exceedsStock) {
      window.alert(
        "Quantity Stock Out melebihi stock tersedia."
      );
      return;
    }

    await onSubmit({
      warehouse_id:
        warehouseId,

      reason,

      movement_date:
        movementDate,

      reference_number:
        referenceNumber ||
        undefined,

      note:
        note || undefined,

      items: items.map(
        (item) => ({
          product_id:
            item.product_id,

          variant_id:
            item.variant_id ||
            null,

          warehouse_id:
            item.warehouse_id,

          quantity:
            Number(
              item.quantity
            ),

          unit_id:
            item.unit_id ||
            null,

          cost_per_unit:
            Number(
              item.cost_per_unit ||
                0
            ),

          note:
            item.note ||
            undefined,
        })
      ),
    });
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-3">

      <StockOutCreateHeader
        totalItems={
          items.length
        }
        totalQuantity={
          totalQuantity
        }
        sourceLabel={
          sourceLabel
        }
        warehouseName={
          warehouseName
        }
        onBack={
          handleBack
        }
      />

      <StockOutCreateForm
        movementDate={
          movementDate
        }
        onMovementDateChange={
          setMovementDate
        }
        reason={reason}
        onReasonChange={
          setReason
        }
        referenceNumber={
          referenceNumber
        }
        onReferenceNumberChange={
          setReferenceNumber
        }
        note={note}
        onNoteChange={
          setNote
        }
      />

      <StockOutItemPicker
        mode={mode}
        tenantId={tenantId}
        unitUuid={unitUuid}
        items={items}
        warehouses={
          warehouses
        }
        loadingWarehouses={
          loadingWarehouses
        }
        selectedProduct={
          selectedProduct
        }
        warehouseId={
          warehouseId
        }
        onWarehouseChange={
          handleWarehouseChange
        }
        onProductChange={
          handleProductChange
        }
        onAdd={
          handleAddItem
        }
      />

      <StockOutItemsTable
        items={items}
        totalQuantity={
          totalQuantity
        }
        onRemove={
          handleRemove
        }
        onQuantityChange={
          handleQuantityChange
        }
        onCostChange={
          handleCostChange
        }
        submitting={
          submitting
        }
        disabled={
          submitting
        }
        onCancel={
          handleBack
        }
        onSave={
          handleSave
        }
      />

      <GlassCard className="p-4">
        <p
          className="
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >
          Stock Out akan mengurangi
          quantity inventory pada gudang
          yang dipilih. Pastikan quantity
          tidak melebihi stock tersedia.
        </p>
      </GlassCard>

    </div>
  );
}