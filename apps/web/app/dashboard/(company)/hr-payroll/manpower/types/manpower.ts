//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\types\manpower.ts
//=======================================================================================

/* =====================================================
   MANPOWER TYPES
===================================================== */

export type ManpowerStatus =
  | "pending"
  | "approved"
  | "rejected";

export type ManpowerEmploymentStatus = "active" | "inactive";

export type ManpowerApprovalHistoryItem = {
  id: string;
  status: ManpowerStatus;
  requested_by_name?: string | null;
  requested_by_email?: string | null;
  approved_by_name?: string | null;
  approved_by_email?: string | null;
  note?: string | null;
  created_at?: string | null;
  approved_at?: string | null;
};

export type ManpowerDocument = {
  id: string;
  filename: string;
  mime?: string | null;
  size?: number | null;
  created_at?: string | null;
};


/* =====================================================
   MANPOWER
===================================================== */

export type Manpower = {
  id: string;
  nama: string;
  nik?: string | null;
  npwp?: string | null;
  no_hp?: string | null;
  tempat_lahir?: string | null;
  tanggal_lahir?: string | null;
  email?: string | null;
  alamat?: string | null;
  pendidikan?: string | null;
  keahlian?: string | null;
  pengalaman_tahun?: number | null;
  sertifikasi?: string | null;
  nomor_sertifikat?: string | null;
  unit_id?: string | null;
  jabatan_id?: string | null;
  jabatan_name?: string | null;
  penempatan_name?: string | null;
  alasan_penempatan?: string | null;
  status: ManpowerStatus;
  employment_status?: ManpowerEmploymentStatus;
  tanggal_keluar?: string | null;
  document_urls?: string[];
  has_pending_mutasi?: boolean;
  created_at?: string;
  updated_at?: string;
  approval_history?: ManpowerApprovalHistoryItem[];
  documents?: ManpowerDocument[];
};


/* =====================================================
   FORM
===================================================== */

export type ManpowerFormValues = {

  nama: string;
  nik: string;
  npwp: string;
  no_hp: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  email: string;
  alamat: string;
  pendidikan: string;
  keahlian: string;
  pengalaman_tahun: string;
  sertifikasi: string;
  nomor_sertifikat: string;
  unit_id: string;
  jabatan_id: string;
  alasan_penempatan: string;

};

/* =====================================================
   OPTIONS
===================================================== */

export type UnitOption = {
  id: string;
  name: string;
};


export type JabatanOption = {
  id: string;
  name: string;
};
