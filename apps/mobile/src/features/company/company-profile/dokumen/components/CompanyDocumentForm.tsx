//===========================================================================================
//apps\mobile\src\features\company\company-profile\dokumen\components\CompanyDocumentForm.tsx
//===========================================================================================
import { View } from 'react-native';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppUploadField, type AppUploadAsset } from '@/components/ui/forms/AppUploadField';
import { COMPANY_DOCUMENT_AREAS, type CompanyDocumentForm as FormState } from '../types/company-document.types';

export function CompanyDocumentForm({ form, file, onChange, onPickFile, onRemoveFile, currentFileName, disabled }: { form: FormState; file: AppUploadAsset | null; onChange: (next: FormState) => void; onPickFile: () => void; onRemoveFile: () => void; currentFileName?: string | null; disabled?: boolean }) {
  return <View style={{ gap: 11, paddingTop: 10, paddingBottom: 14 }}>
    <AppSearchableSelect label="Kategori dokumen" required value={form.category} placeholder="Pilih kategori" searchPlaceholder="Cari kategori…" options={COMPANY_DOCUMENT_AREAS.map((area) => ({ value: area.id, label: area.title }))} disabled={disabled} onValueChange={(category) => onChange({ ...form, category: category as FormState['category'] })} />
    <AppTextInput label="Nama dokumen" required value={form.title} onChangeText={(title) => onChange({ ...form, title })} placeholder="Contoh: SOP Penerimaan Barang" density="compact" editable={!disabled} />
    <AppTextArea label="Deskripsi" value={form.description} onChangeText={(description) => onChange({ ...form, description })} placeholder="Ringkasan isi atau kegunaan dokumen" minHeight={72} />
    <AppUploadField label="File dokumen" required={!currentFileName} helperText="PDF, Word, Excel, PowerPoint, JPG, atau PNG. Maksimal 20 MB." value={file ? [file] : []} onPick={onPickFile} buttonLabel={file ? 'Ganti file' : currentFileName ? 'Ganti file' : 'Pilih file'} allowReplace maxFiles={1} presentation="list" onRemove={onRemoveFile} disabled={disabled} />
    {currentFileName && !file ? <AppTextInput label="File saat ini" value={currentFileName} editable={false} density="compact" /> : null}
  </View>;
}
