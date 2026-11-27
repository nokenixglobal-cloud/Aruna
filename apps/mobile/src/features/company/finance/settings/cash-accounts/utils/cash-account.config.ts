//============================================================================================
//apps\mobile\src\features\company\finance\settings\cash-accounts\utils\cash-account.config.ts
//============================================================================================
import type { FinanceSettingField } from '../../shared/types/finance-setting.types';
export const CASH_ACCOUNT_FIELDS: FinanceSettingField[] = [
  { key: 'account_name', label: 'Nama akun', placeholder: 'Contoh: Kas Operasional', required: true },
  { key: 'account_code', label: 'Kode akun', placeholder: 'Opsional' },
  { key: 'account_type', label: 'Jenis akun', kind: 'select', required: true, options: [{ value: 'KAS', label: 'Kas' }, { value: 'BANK', label: 'Bank' }, { value: 'E-WALLET', label: 'E-Wallet' }] },
  { key: 'bank_name', label: 'Nama bank / penyedia', placeholder: 'Contoh: Bank Mandiri' },
  { key: 'account_number', label: 'Nomor rekening', placeholder: 'Nomor rekening atau akun' },
  { key: 'account_holder_name', label: 'Nama pemilik rekening', placeholder: 'Sesuai buku rekening' },
  { key: 'description', label: 'Keterangan', kind: 'multiline', placeholder: 'Keterangan tambahan' },
];
