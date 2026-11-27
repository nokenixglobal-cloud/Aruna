//======================================================
// apps\web\shared\base-features\ownership\types\ownership.types.ts
//======================================================

export type OwnershipMode =
  | "company"
  | "koperasi";

/* =====================================================
   COMPANY
===================================================== */

export interface CompanyOwner {
  id: string;
  name: string;
  role: string;
  nik?: string;
  npwp?: string;
  address?: string;
}

/* =====================================================
   KOPERASI
===================================================== */

export interface CooperativeOwner {
  id: string;
  nomor_anggota?: string;
  nama?: string;
  status?: string;
  no_hp?: string;
  email?: string;
  total_simpanan?: number | string;
}

/* =====================================================
   FORM
===================================================== */

export interface OwnershipFormData {
  name: string;
  identityNumber: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  npwp: string;
}

/* =====================================================
   PROPS
===================================================== */

export interface OwnershipHeaderProps {
  mode: OwnershipMode;
  onAdd: () => void;
}

export interface OwnershipTableProps {
  mode: OwnershipMode;
  data: Array<
    CompanyOwner |
    CooperativeOwner
  >;
  loading?: boolean;
  onDelete: (id: string) => void;
  onDetail?: (id: string) => void;
}

export interface OwnershipFormProps {
  mode: OwnershipMode;
  form: OwnershipFormData;
  loading?: boolean;
  onChange: <
    K extends keyof OwnershipFormData
  >(
    field: K,
    value: OwnershipFormData[K],
  ) => void;
}

export interface OwnershipDeleteModalProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

