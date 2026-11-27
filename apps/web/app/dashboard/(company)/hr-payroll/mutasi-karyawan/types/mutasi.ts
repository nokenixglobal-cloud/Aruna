export type MutasiStatus = "pending" | "approved" | "rejected" | string;

export type MutasiRecord = {
  id: string;
  company_id: string;
  manpower_id: string;
  jabatan_id: string;
  unit_usaha_id: string | null;
  penempatan_type: "company" | "unit" | string | null;
  alasan: string | null;
  status: MutasiStatus;
  created_at: string;
  updated_at?: string;
  employee_name?: string;
  old_position_name?: string | null;
  new_position_name?: string | null;
  old_placement_name?: string | null;
  new_placement_name?: string | null;
};

export type MutasiDetail = MutasiRecord & {
  nama: string;
  email?: string | null;
  jabatan_lama_name?: string | null;
  jabatan_baru_name?: string | null;
  penempatan_lama_name?: string | null;
  penempatan_baru_name?: string | null;
};

export type MutasiManpowerOption = {
  id: string;
  nama: string;
  email?: string | null;
  jabatan_id?: string | null;
  jabatan_name?: string | null;
  unit_id?: string | null;
  unit_usaha_id?: string | null;
  penempatan_name?: string | null;
  status?: string;
  employment_status?: string;
  tanggal_lahir?: string | null;
  pendidikan?: string | null;
  keahlian?: string | null;
  no_hp?: string | null;
};

export type MutasiJabatanOption = {
  id: string;
  name: string;
  is_active?: boolean;
};

export type MutasiUnitOption = {
  unit_uuid: string;
  unit_name: string;
};

export type MutasiPlacementOption = {
  unit_id: string | null;
  unit_name: string | null;
};

export type MutasiCompanyOption = {
  company_name: string;
  units: MutasiUnitOption[];
};

export type MutasiFormOptions = {
  manpower: MutasiManpowerOption[];
  jabatan: MutasiJabatanOption[];
  company: MutasiCompanyOption | null;
};

export type MutasiFormValues = {
  manpower_id: string;
  jabatan_id: string;
  unit_usaha_id: string;
  alasan: string;
};

export type MutasiFilterStatus = "all" | "pending" | "approved" | "rejected";

export type MutasiCounts = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
};

export type MutasiDialogKind = "confirm" | "success" | "error" | "warning";

export type MutasiDialogState = {
  kind: MutasiDialogKind;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm?: () => void | Promise<void>;
};
