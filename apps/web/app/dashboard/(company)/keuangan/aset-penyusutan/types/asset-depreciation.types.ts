export type DepreciationStatus =
  | 'ACTIVE'
  | 'FULLY_DEPRECIATED'
  | 'NOT_OWNED'
  | 'NOT_ACQUIRED'
  | 'MISSING_USEFUL_LIFE'
  | 'INVALID_VALUES'
  | 'UNSUPPORTED_METHOD'
  | 'DISPOSED';

export interface AssetDepreciationRow {
  id: string;
  nama_aset: string;
  kategori: string | null;
  tanggal_perolehan: string | null;
  nilai_perolehan: number;
  nilai_residu: number;
  masa_manfaat: number;
  metode_depresiasi: string;
  penyusutan_periode: number;
  penyusutan_tahunan: number;
  akumulasi_penyusutan: number;
  nilai_buku: number;
  status: DepreciationStatus;
  reason: string | null;
  included_in_schedule: boolean;
}

export interface AssetDepreciationSummary {
  asset_count: number;
  excluded_count: number;
  period_depreciation: number;
  annual_depreciation: number;
  accumulated_depreciation: number;
  book_value: number;
}

export interface AssetDepreciationResponse {
  period: string;
  period_start: string;
  period_end: string;
  method_basis: string;
  summary: AssetDepreciationSummary;
  rows: AssetDepreciationRow[];
}
