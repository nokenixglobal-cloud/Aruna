//==============================================================
//apps\web\app\admin\tenants-seller\types\tenant-seller.types.ts
//==============================================================
export type TenantSeller = {
  id: string;
  nama: string;
  email: string | null;
  no_hp: string | null;
  bidang_nama: string | null;
  bidang_usaha_id: string | null;
  kabupaten: string | null;
  provinsi: string | null;
  alamat: string | null;
  alamat_detail: string | null;
  logo_url: string | null;
  tagline: string | null;
  email_toko: string | null;
  telepon_toko: string | null;
  subscription_billing_cycle: string | null;
  subscription_started_at: string | null;
  subscription_amount: number | string | null;
  payment_due_at: string | null;
  deactivated_at?: string | null;
  deletion_eligible?: boolean;
  can_delete_permanently?: boolean;
  is_active: boolean | number;
  created_at: string;
};

export type TenantSellerFilter = {
  search: string;
  status: string;
  bidangUsaha: string;
  kabupatenId: string;
};

export type SelectOption = { id: string; name: string };
export type BusinessFieldOption = { id?: string; kode: string; nama: string };
