//======================================================
// apps/web/app/admin/master/bidang-usaha/types/business-field.types.ts
//======================================================

import type {
  LucideIcon,
} from "lucide-react";

/* =====================================================
   ENTITY
===================================================== */

export interface BusinessFieldType {

  id: string;

  kode: string;

  nama: string;

  keterangan: string | null;

  icon: string | null;

  sort_order: number;

  is_active: boolean;

  created_at: string;

  updated_at: string;

}

/* =====================================================
   FORM
===================================================== */

export interface BusinessFieldFormData {

  kode: string;

  nama: string;

  keterangan: string;

  icon: string;

  sort_order: number;

  is_active: boolean;

}

/* =====================================================
   PAYLOAD
===================================================== */

export type CreateBusinessFieldPayload =
  BusinessFieldFormData;

export type UpdateBusinessFieldPayload =
  Partial<BusinessFieldFormData>;

/* =====================================================
   FORM PROPS
===================================================== */

export interface BusinessFieldFormProps {

  form: BusinessFieldFormData;

  loading?: boolean;

  editing: boolean;

  onChange: <
    K extends keyof BusinessFieldFormData
  >(
    field: K,
    value: BusinessFieldFormData[K],
  ) => void;

  onSubmit: () => void;

  onCancel: () => void;

}

/* =====================================================
   ROW PROPS
===================================================== */

export interface BusinessFieldRowProps {

  item: BusinessFieldType;

  index: number;

  onEdit: (
    item: BusinessFieldType,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
    active: boolean,
  ) => void;

}

/* =====================================================
   LIST PROPS
===================================================== */

export interface BusinessFieldListProps {

  items: BusinessFieldType[];

  loading: boolean;

  onEdit: (
    item: BusinessFieldType,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
    active: boolean,
  ) => void;

}

/* =====================================================
   ICON OPTION
===================================================== */

export interface BusinessFieldIconOption {

  value: string;

  label: string;

  icon?: LucideIcon;

}

