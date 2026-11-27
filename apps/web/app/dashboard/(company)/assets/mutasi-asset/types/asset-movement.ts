export type AssetMovementLocation = { id: string; name: string } | null;

export type AssetMovementAsset = {
  id: string;
  nama_aset: string;
  kategori?: { name?: string } | null;
};

export type AssetMovementRow = {
  id: string;
  asset_id: string;
  location_id: string;
  tanggal_mulai: string;
  tanggal_selesai?: string | null;
  tanggal_mutasi?: string;
  keterangan?: string | null;
  status?: "completed";
  asset?: AssetMovementAsset | null;
  dari_lokasi?: AssetMovementLocation;
  ke_lokasi?: AssetMovementLocation;
};

export type AssetMovementAssetOption = AssetMovementAsset & {
  location_id?: string | null;
  location?: AssetMovementLocation;
};

export type AssetMovementLocationOption = {
  id: string;
  name: string;
  is_active?: boolean;
};

export type CreateAssetMovementPayload = {
  location_id: string;
  tanggal_update: string;
  keterangan_mutasi?: string | null;
};
