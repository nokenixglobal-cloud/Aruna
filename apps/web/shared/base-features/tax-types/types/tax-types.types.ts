//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/types/tax-types.types.ts
//======================================================

export interface TaxType {
  id: string;

  company_id?: string | null;

  code: string;

  category: "PPN" | "PPh";

  type: string;

  rate: number;

  name: string;

  description?: string | null;

  isActive: boolean;
}

export type TaxTypeMode = "COMPANY" | "SYSTEM";


/* =====================================================
   FORM
===================================================== */

export interface TaxTypeFormData {
  code: string;

  category: "PPN" | "PPh";

  type: string;

  /**
   * String agar input desimal
   * dapat diketik dengan nyaman.
   *
   * Contoh:
   * 11
   * 11.
   * 11,5
   * 11.5
   */
  rate: string;

  name: string;

  description: string;

  is_active: boolean;
}


/* =====================================================
   ACTION
===================================================== */

export type TaxTypeAction =
  | "create"
  | "update"
  | "toggle"
  | "delete";


export interface TaxTypeActionTarget {
  id: string;

  action: TaxTypeAction;

  nextStatus?: boolean;
}


/* =====================================================
   CREATE PAYLOAD
===================================================== */

export interface CreateTaxTypePayload {
  code: string;

  category: "PPN" | "PPh";

  type: string;

  rate: number;

  name: string;

  description?: string;

  is_active?: boolean;
}


/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export interface UpdateTaxTypePayload {
  code?: string;

  category?: "PPN" | "PPh";

  type?: string;

  rate?: number;

  name?: string;

  description?: string;

  is_active?: boolean;
}
