export type AssetRecord = {
  id: string;
  nama_aset: string;
  nilai_perolehan?: number | string;
  tipe_aset?: string;
  status?: { name?: string } | string;
  kategori?: { name?: string };
  location?: { id?: string; name?: string };
  kondisi?: { name?: string };
  [key: string]: unknown;
};

export type AssetMovementRecord = { id: string; asset_id?: string; [key: string]: unknown };
export type AssetDisposalRecord = { id: string; asset_id?: string; nilai_sisa?: number | string; [key: string]: unknown };
export type AssetsDashboardData = { assets: AssetRecord[]; movements: AssetMovementRecord[]; disposals: AssetDisposalRecord[] };
