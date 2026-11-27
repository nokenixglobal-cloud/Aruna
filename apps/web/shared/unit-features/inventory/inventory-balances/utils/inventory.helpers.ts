//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\utils\inventory.helpers.ts
//===================================================================

import type {
  InventoryBalancesData,
  InventoryRange,
  InventorySummary,
} from "../types/inventory.types";

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(
    Number(value || 0)
  );
}

export function getRangeLabel(range: InventoryRange): string {
  switch (range) {
    case "7d":
      return "7 Hari";

    case "90d":
      return "90 Hari";

    case "30d":
    default:
      return "30 Hari";
  }
}

export function getMovementLabel(
  summary: InventorySummary
): string {
  return `+${formatNumber(summary.stockIn)} / -${formatNumber(
    summary.stockOut
  )}`;
}

export function getInventoryValueLabel(
  summary: InventorySummary
): string {
  return formatRupiah(summary.inventoryValue);
}

export function getCriticalItemCount(
  data: InventoryBalancesData
): number {
  return data.criticalItems.length;
}

export function getFastMovingCount(
  data: InventoryBalancesData
): number {
  return data.intelligence.fastMoving.length;
}

export function getSlowMovingCount(
  data: InventoryBalancesData
): number {
  return data.intelligence.slowMoving.length;
}

export function isInventoryCritical(
  stock: number,
  minStock: number
): boolean {
  return Number(stock || 0) <= Number(minStock || 0);
}

export function getActivityLabel(
  type: string
): string {
  switch (type) {
    case "in":
      return "Stock In";

    case "out":
      return "Stock Out";

    case "adjustment":
      return "Adjustment";

    case "opname":
      return "Opname";

    case "import":
      return "Import";

    default:
      return "Inventory";
  }
}

export function getActivityStatus(
  type: string
): "success" | "warning" | "info" | "neutral" {
  switch (type) {
    case "in":
      return "success";

    case "out":
      return "warning";

    case "adjustment":
    case "opname":
    case "import":
      return "info";

    default:
      return "neutral";
  }
}

