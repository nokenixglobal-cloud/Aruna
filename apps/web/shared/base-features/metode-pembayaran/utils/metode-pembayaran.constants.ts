//===============================================================================
// apps\web\shared\base-features\metode-pembayaran\utils\metode-pembayaran.constants.ts
//===============================================================================

import type {
  MetodePembayaranFormData,
} from "../types/metode-pembayaran.types";

/* =====================================================
   DEFAULT FORM
===================================================== */

export const DEFAULT_FORM:
  Readonly<MetodePembayaranFormData> = {
  name: "",
  type: "",
  description: "",
  unitUuids: [],
};