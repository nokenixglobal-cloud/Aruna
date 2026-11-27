export type DisposalStatus = "pending" | "approved" | "rejected" | "executed";

export type DisposalAsset = {
  id: string;
  nama_aset: string;
  nilai_perolehan?: number | string;
  nilai_residu?: number | string;
  kategori?: { name?: string } | null;
};

export type AssetDisposal = {
  id: string;
  asset_id: string;
  asset?: DisposalAsset | null;
  tanggal_pengajuan: string;
  tanggal_eksekusi?: string | null;
  alasan?: string | null;
  nilai_buku: number | string;
  nilai_sisa: number | string;
  status: DisposalStatus;
  created_at?: string;
};

export type CreateAssetDisposalPayload = {
  asset_id: string;
  tanggal_pengajuan: string;
  alasan: string;
  nilai_buku: number;
  nilai_sisa: number;
};

export type DisposalTableRow = AssetDisposal & {
  rowNumber: number;
  assetName: string;
  requestDate: string;
  executionDate: string;
};
