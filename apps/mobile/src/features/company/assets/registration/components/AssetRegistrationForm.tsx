import { View } from 'react-native';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import type { AssetsDashboardData } from '../../shared/types/assets.types';
import type { AssetRegistrationForm as Form } from '../types/asset-registration.types';

export function AssetRegistrationForm({ form, data, onChange }: { form: Form; data: AssetsDashboardData; onChange: (value: Form) => void }) {
  const set = (patch: Partial<Form>) => onChange({ ...form, ...patch });
  const options = (rows: any[]) => rows.map((row) => ({ value: String(row.id || ''), label: String(row.name || row.nama || row.full_name || 'Pilihan') }));
  return <View style={{ gap: 10 }}>
    <AppTextInput label="Nama aset" value={form.nama_aset} onChangeText={(nama_aset) => set({ nama_aset })} placeholder="Contoh: Laptop operasional" required />
    <AppSearchableSelect label="Kategori" value={form.kategori_id} options={options(data.categories)} onValueChange={(kategori_id) => set({ kategori_id })} placeholder="Pilih kategori aset" required />
    <AppFilterTabs accessibilityLabel="Kepemilikan aset" options={[{ value: 'milik', label: 'Milik' }, { value: 'sewa', label: 'Sewa' }]} value={form.tipe_aset} onValueChange={(value) => set({ tipe_aset: value as Form['tipe_aset'] })} />
    <AppSearchableSelect label="Lokasi" value={form.location_id} options={options(data.locations)} onValueChange={(location_id) => set({ location_id })} placeholder="Pilih lokasi" />
    <AppSearchableSelect label="Kondisi" value={form.kondisi_id} options={options(data.conditions)} onValueChange={(kondisi_id) => set({ kondisi_id })} placeholder="Pilih kondisi" />
    {form.tipe_aset === 'milik' ? <AppDatePicker label="Tanggal perolehan" value={form.tanggal_perolehan} onChange={(tanggal_perolehan) => set({ tanggal_perolehan })} required /> : <><AppDatePicker label="Mulai sewa" value={form.tanggal_mulai_sewa} onChange={(tanggal_mulai_sewa) => set({ tanggal_mulai_sewa })} required /><AppDatePicker label="Akhir sewa" value={form.tanggal_akhir_sewa} minDate={form.tanggal_mulai_sewa || undefined} onChange={(tanggal_akhir_sewa) => set({ tanggal_akhir_sewa })} required /></>}
    <AppTextInput label="Jumlah" value={form.jumlah} onChangeText={(jumlah) => set({ jumlah: jumlah.replace(/[^\d]/g, '') })} placeholder="1" keyboardType="numeric" />
    <AppTextInput label="Satuan" value={form.satuan} onChangeText={(satuan) => set({ satuan })} placeholder="Unit" />
    <AppTextInput label="Nilai perolehan" value={form.nilai_perolehan} onChangeText={(nilai_perolehan) => set({ nilai_perolehan: nilai_perolehan.replace(/[^\d]/g, '') })} placeholder="0" keyboardType="numeric" />
    <AppTextInput label="Masa manfaat (tahun)" value={form.masa_manfaat} onChangeText={(masa_manfaat) => set({ masa_manfaat: masa_manfaat.replace(/[^\d]/g, '') })} placeholder="Contoh: 5" keyboardType="numeric" />
    <AppTextInput label="Nilai residu" value={form.nilai_residu} onChangeText={(nilai_residu) => set({ nilai_residu: nilai_residu.replace(/[^\d]/g, '') })} placeholder="0" keyboardType="numeric" />
    <AppSearchableSelect label="Metode depresiasi" value={form.metode_depresiasi} options={[{ value: 'garis_lurus', label: 'Garis lurus' }, { value: 'saldo_menurun', label: 'Saldo menurun' }, { value: 'tanpa_depresiasi', label: 'Tanpa depresiasi' }]} onValueChange={(metode_depresiasi) => set({ metode_depresiasi })} placeholder="Pilih metode" />
    <AppSearchableSelect label="Status" value={form.status_id} options={options(data.statuses)} onValueChange={(status_id) => set({ status_id })} placeholder="Pilih status" />
    <AppSearchableSelect label="Penanggung jawab" value={form.pic_manpower_id} options={options(data.manpower)} onValueChange={(pic_manpower_id) => set({ pic_manpower_id })} placeholder="Pilih PIC (opsional)" />
    <AppTextArea label="Keterangan" value={form.keterangan} onChangeText={(keterangan) => set({ keterangan })} placeholder="Catatan aset (opsional)" minHeight={78} />
  </View>;
}
