export type AssetMovementKind = 'lokasi' | 'pic';
export type AssetMovementRequest = { asset_id: string; location_id?: string; manpower_id?: string; tanggal_mulai?: string; tanggal_penyerahan?: string; company_id?: string; keterangan?: string };
