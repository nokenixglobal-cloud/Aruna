//============================================================================================
//apps\mobile\src\features\company\company-profile\aset-fasilitas\types\company-asset.types.ts
//============================================================================================
export type CompanyAsset = {
  id: string | number;
  nama_aset?: string | null;
  nilai_perolehan?: number | string | null;
  location?: string | null;
  kategori?: { id?: string | number; name?: string | null } | null;
  status?: { name?: string | null } | null;
  [key: string]: unknown;
};
