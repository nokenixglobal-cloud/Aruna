//====================================================================================
//apps\mobile\src\features\company\finance\settings\tax-types\utils\tax-type.config.ts
//====================================================================================
import type { FinanceSettingField } from '../../shared/types/finance-setting.types';
export const TAX_TYPE_FIELDS: FinanceSettingField[] = [
  { key: 'code', label: 'Kode pajak', placeholder: 'Contoh: PPN-11', required: true },
  { key: 'category', label: 'Kategori pajak', kind: 'select', required: true, options: [{ value: 'PPN', label: 'PPN' }, { value: 'PPh', label: 'PPh' }] },
  { key: 'type', label: 'Tipe pajak', placeholder: 'Contoh: PPN Keluaran', required: true },
  { key: 'rate', label: 'Tarif (%)', kind: 'number', placeholder: '11', required: true },
  { key: 'name', label: 'Nama pajak', placeholder: 'Contoh: Pajak Pertambahan Nilai', required: true },
  { key: 'description', label: 'Keterangan', kind: 'multiline', placeholder: 'Keterangan tambahan' },
];
