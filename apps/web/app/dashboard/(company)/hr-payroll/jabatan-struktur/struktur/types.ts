//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\struktur\types.ts
//==============================================================================

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | null;

//==============================================================================
// MASTER JABATAN
//==============================================================================

export type Jabatan = {
  id: string;
  name: string;
  description?: string | null;
  is_active?: boolean;
  approval_status?: ApprovalStatus;
};

//==============================================================================
// UNIT USAHA
//==============================================================================

export type UnitUsaha = {
  unit_uuid: string;
  unit_name: string;
};

//==============================================================================
// COMPANY
//==============================================================================

export type Company = {
  id?: string;
  company_uuid?: string;
  company_name: string;
  company_type?: string | null;
  units?: UnitUsaha[];
};

//==============================================================================
// PENEMPATAN
//==============================================================================

export type PlacementType =
  | "company"
  | "unit";

//==============================================================================
// POSISI STRUKTUR
//==============================================================================

export type Posisi = {
  id: string;

  jabatan: Jabatan;

  /**
   * UUID unit usaha.
   * null / undefined berarti Company/Pusat.
   *
   * Digunakan sebagai ID untuk menentukan
   * posisi masuk ke card Unit Usaha mana.
   */
  unit_id?: string | null;

  /**
   * Nama unit usaha.
   * Digunakan untuk informasi/display.
   */
  unit_usaha?: string | null;

  approval_status?: ApprovalStatus;

  is_active?: boolean;

  description?: string | null;
};

//==============================================================================
// PENEMPATAN TERSTRUKTUR
//==============================================================================

export type StrukturPlacement = {
  id: string;

  type: PlacementType;

  /**
   * "PUSAT" untuk Company,
   * unit_uuid untuk Unit Usaha.
   */
  placement_id: string;

  name: string;

  company_name?: string | null;

  positions: Posisi[];
};

//==============================================================================
// FORM STRUKTUR
//==============================================================================

export type StrukturFormData = {
  /**
   * Dikirim otomatis berdasarkan card
   * yang menekan tombol "+ Tambah Posisi".
   */
  placement_id: string;

  /**
   * Jabatan yang dialokasikan ke placement.
   */
  jabatan_id: string;
};
