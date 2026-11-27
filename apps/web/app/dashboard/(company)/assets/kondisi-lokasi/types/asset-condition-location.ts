export type AssetReference = { id: string; name?: string };

export type CompanyAssetRow = {
  id: string;
  company_id?: string;
  nama_aset: string;
  kategori?: AssetReference | null;
  kondisi?: AssetReference | null;
  kondisi_id?: string | null;
  status?: AssetReference | null;
  location?: AssetReference | null;
  location_id?: string | null;
  jumlah?: number | null;
  satuan?: string | null;
  nilai_perolehan?: number | string | null;
};

export type AssetChoice = Pick<CompanyAssetRow, "id" | "nama_aset" | "kategori" | "kondisi" | "kondisi_id" | "location" | "location_id">;

export type ConditionOption = { id: string; name: string; is_active?: boolean; company_id?: string | null };
export type LocationOption = { id: string; name: string; is_active?: boolean; company_id?: string | null };

export type AssetMutationPayload = {
  kondisi_id?: string | null;
  location_id?: string | null;
  tanggal_update: string;
  keterangan_mutasi?: string | null;
};
