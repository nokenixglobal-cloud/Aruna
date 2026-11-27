import { deleteAssetRequest, saveAssetRequest } from '../../shared/services/assets.service';
import type { AssetRegistrationForm } from '../types/asset-registration.types';

export async function saveAssetRegistration(token: string, form: AssetRegistrationForm, assetId?: string) {
  const payload = {
    ...form, nama_aset: form.nama_aset.trim(), jumlah: Number(form.jumlah || 1), nilai_perolehan: Number(form.nilai_perolehan || 0),
    masa_manfaat: Number(form.masa_manfaat || 0) || undefined, nilai_residu: Number(form.nilai_residu || 0),
    tanggal_perolehan: form.tipe_aset === 'milik' ? form.tanggal_perolehan || undefined : undefined,
    tanggal_mulai_sewa: form.tipe_aset === 'sewa' ? form.tanggal_mulai_sewa || undefined : undefined,
    tanggal_akhir_sewa: form.tipe_aset === 'sewa' ? form.tanggal_akhir_sewa || undefined : undefined,
    location_id: form.location_id || undefined, kondisi_id: form.kondisi_id || undefined, status_id: form.status_id || undefined,
    pic_manpower_id: form.pic_manpower_id || undefined, satuan: form.satuan.trim() || undefined, keterangan: form.keterangan.trim() || undefined,
  };
  return saveAssetRequest(assetId ? `/assets/company-assets/${assetId}` : '/assets/company-assets', token, assetId ? 'PATCH' : 'POST', payload);
}

export function removeAssetRegistration(token: string, assetId: string) {
  return deleteAssetRequest(`/assets/company-assets/${assetId}`, token);
}
