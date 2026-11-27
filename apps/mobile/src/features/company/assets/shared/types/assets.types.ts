export type AssetRecord = Record<string, any> & { id?: string; nama_aset?: string; nilai_perolehan?: number | string };
export type AssetsSection = 'overview' | 'disposal' | 'kondisi-lokasi' | 'laporan' | 'mutasi-asset' | 'pengaturan' | 'perawatan' | 'pic-asset' | 'registration';
export type AssetsDashboardData = {
  assets: AssetRecord[];
  movements: AssetRecord[];
  disposals: AssetRecord[];
  pics: AssetRecord[];
  locations: AssetRecord[];
  conditions: AssetRecord[];
  statuses: AssetRecord[];
  categories: AssetRecord[];
  manpower: AssetRecord[];
  warnings: string[];
};

export type AssetActionForm = {
  asset_id: string;
  nama_aset: string;
  kategori_id: string;
  tipe_aset: 'milik' | 'sewa';
  location_id: string;
  kondisi_id: string;
  tanggal: string;
  tanggal_mulai_sewa: string;
  tanggal_akhir_sewa: string;
  jumlah: string;
  satuan: string;
  nilai_perolehan: string;
  masa_manfaat: string;
  nilai_residu: string;
  metode_depresiasi: string;
  status_id: string;
  pic_manpower_id: string;
  alasan: string;
  keterangan: string;
  manpower_id: string;
  tipe_mutasi: 'lokasi' | 'pic';
  dari_id: string;
  ke_id: string;
};

export const EMPTY_ASSET_ACTION_FORM: AssetActionForm = {
  asset_id: '', nama_aset: '', kategori_id: '', tipe_aset: 'milik', location_id: '', kondisi_id: '',
  tanggal: new Date().toISOString().slice(0, 10), tanggal_mulai_sewa: '', tanggal_akhir_sewa: '', jumlah: '1', satuan: '',
  nilai_perolehan: '', masa_manfaat: '', nilai_residu: '', metode_depresiasi: '', status_id: '', pic_manpower_id: '', alasan: '', keterangan: '',
  manpower_id: '', tipe_mutasi: 'lokasi', dari_id: '', ke_id: '',
};
