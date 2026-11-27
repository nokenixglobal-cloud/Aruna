//======================================================
// apps/web/app/admin/master/pricing/types/pricing.types.ts
//======================================================


export interface BusinessFieldType {
  id: string;
  kode: string;
  nama: string;
  icon?: string;
  keterangan?: string;
  is_active: boolean;
}

/* =====================================================
   PRICING RECORD (API)
===================================================== */

export interface PricingRecord {
  id: string;
  bidang_usaha_id: string;
  billing_cycle:
    "MONTHLY" |
    "YEARLY";
  price: number;
  is_active: boolean;
}

/* =====================================================
   ROW (UI)
===================================================== */

export interface PricingRowType {
  bidangUsahaId: string;
  bidangNama: string;
  bidangKode: string;
  bidangIcon?: string;
  bidangDescription?: string;
  yearlyId?: string;
  monthlyId?: string;
  hargaTahunan?: number;
  hargaBulanan?: number;
  isActive: boolean;
}

/* =====================================================
   FORM
===================================================== */

export interface PricingFormData {
  bidangUsahaId: string;
  hargaTahunan: number;
  hargaBulanan: number;
}

/* =====================================================
   CREATE PAYLOAD
===================================================== */

export interface CreatePricingPayload {
  bidang_usaha_id: string;
  billing_cycle:
    "MONTHLY" |
    "YEARLY";
  price: number;
}

/* =====================================================
   UPDATE PAYLOAD
===================================================== */

export interface UpdatePricingPayload {
  price?: number;
  is_active?: boolean;
}

/* =====================================================
   FORM PROPS
===================================================== */

export interface PricingFormProps {

  bidangUsaha: BusinessFieldType[];
  form: PricingFormData;
  loading?: boolean;
  onChange: <
    K extends keyof PricingFormData
  >(
    field: K,
    value: PricingFormData[K],
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

/* =====================================================
   ROW PROPS
===================================================== */

export interface PricingRowProps {
  item: PricingRowType;
  index: number;
  onEdit: (item: PricingRowType) => void;
  onDelete: (item: PricingRowType) => void;
}

/* =====================================================
   LIST PROPS
===================================================== */

export interface PricingListProps {
  items: PricingRowType[];
  onEdit:
    (
      item:
      PricingRowType,
    ) => void;

  onDelete:
    (
      item:
      PricingRowType,
    ) => void;
}

