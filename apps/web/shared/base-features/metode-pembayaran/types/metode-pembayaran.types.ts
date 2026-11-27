/*============================================================================
  apps\web\shared\base-features\metode-pembayaran\types\metode-pembayaran.types.ts
============================================================================*/

/* =====================================================
   PAYMENT METHOD TYPE
===================================================== */

export type PaymentMethodType =
  string;


/* =====================================================
   PAYMENT METHOD
===================================================== */

export interface MetodePembayaran {
  id: string;
  companyId?: string | null;
  tenantId?: string | null;
  name: string;
  type: PaymentMethodType;
  description?: string | null;
  isActive: boolean;

  /**
   * Digunakan pada mode COMPANY.
   * Tenant dan System tidak memiliki relasi Unit Usaha.
   */
  unitUuids?: string[];
}


/* =====================================================
   FORM
===================================================== */

export interface MetodePembayaranFormData {
  id?: string;
  name: string;
  type: string;
  description: string;
  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids: string[];
}


/* =====================================================
   CREATE
===================================================== */

export interface CreateMetodePembayaranPayload {
  name: string;
  type: string;
  description?: string | null;

  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids?: string[];
}


/* =====================================================
   UPDATE
===================================================== */

export interface UpdateMetodePembayaranPayload {
  name?: string;
  type?: string;
  description?: string | null;
  isActive?: boolean;

  /**
   * Hanya digunakan pada mode COMPANY.
   */
  unitUuids?: string[];
}


/* =====================================================
   PAGE MODE
===================================================== */

export type MetodePembayaranMode =
  | "COMPANY"
  | "TENANT"
  | "SYSTEM";


/* =====================================================
   PAGE PROPS
===================================================== */

export interface MetodePembayaranPageProps {
  mode: MetodePembayaranMode;

  /**
   * Context perusahaan.
   * Digunakan saat mode COMPANY.
   */
  companyId?: string;

  /**
   * Context tenant.
   * Digunakan saat mode TENANT.
   */
  tenantId?: string;
}