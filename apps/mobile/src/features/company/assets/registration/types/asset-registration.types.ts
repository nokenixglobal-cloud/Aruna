export type AssetRegistrationForm = {
  nama_aset: string; kategori_id: string; tipe_aset: 'milik' | 'sewa'; location_id: string; kondisi_id: string; status_id: string;
  pic_manpower_id: string; tanggal_perolehan: string; tanggal_mulai_sewa: string; tanggal_akhir_sewa: string; jumlah: string; satuan: string;
  nilai_perolehan: string; masa_manfaat: string; nilai_residu: string; metode_depresiasi: string; keterangan: string;
};
export const EMPTY_ASSET_REGISTRATION: AssetRegistrationForm = { nama_aset: '', kategori_id: '', tipe_aset: 'milik', location_id: '', kondisi_id: '', status_id: '', pic_manpower_id: '', tanggal_perolehan: new Date().toISOString().slice(0, 10), tanggal_mulai_sewa: '', tanggal_akhir_sewa: '', jumlah: '1', satuan: '', nilai_perolehan: '', masa_manfaat: '', nilai_residu: '', metode_depresiasi: '', keterangan: '' };
