// ===============================================
// D:\aruna\apps\web\lib\utils.ts
// Aruna Premium Utility — Class Merge Helper
// ===============================================

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn(...classes)
 * -------------------------------------------------
 * - Merge class tailwind yang tabrakan (bg-red-500 vs bg-blue-500 → bg-blue-500)
 * - Support string, array, object boolean, nested style
 * - Type-safe (ClassValue) — tanpa `any`
 * - Sesuai standard shadcn + next.js 14+
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
