//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\jabatan\types.ts
//==============================================================================

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | null;

//==============================================================================
// JABATAN ITEM
//==============================================================================

export type JabatanItem = {
  id?: string;
  description: string;
  sort_order: number;
};

//==============================================================================
// JABATAN
//==============================================================================

export type Jabatan = {
  id: string;

  name: string;

  description?: string | null;

  is_active: boolean;

  approval_status?: ApprovalStatus;

  tugas_utama?: JabatanItem[];

  tanggung_jawab?: JabatanItem[];
};

//==============================================================================
// JABATAN FORM DATA
//==============================================================================

export type JabatanFormData = {
  name: string;

  description: string;

  tugas_utama: JabatanItem[];

  tanggung_jawab: JabatanItem[];
};