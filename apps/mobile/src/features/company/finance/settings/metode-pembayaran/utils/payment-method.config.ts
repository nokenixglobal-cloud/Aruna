//==================================================================================================
//apps\mobile\src\features\company\finance\settings\metode-pembayaran\utils\payment-method.config.ts
//==================================================================================================
import type { FinanceSettingField } from '../../shared/types/finance-setting.types';
export const PAYMENT_METHOD_FIELDS: FinanceSettingField[] = [
  { key: 'name', label: 'Nama metode pembayaran', placeholder: 'Contoh: Transfer Bank', required: true },
  { key: 'type', label: 'Jenis pembayaran', kind: 'select', required: true },
  { key: 'description', label: 'Keterangan', kind: 'multiline', placeholder: 'Keterangan tambahan' },
];
