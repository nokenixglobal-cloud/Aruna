//=========================================================================================
//apps\mobile\src\features\company\company-profile\struktur\types\company-position.types.ts
//=========================================================================================
export type CompanyPosition = {
  id: string | number;
  jabatan?: { name?: string | null; level?: number | string | null } | null;
  unit_usaha?: string | null;
  nama_karyawan?: string | null;
  no_hp?: string | null;
};
