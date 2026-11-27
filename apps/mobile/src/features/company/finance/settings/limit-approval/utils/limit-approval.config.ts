//===============================================================================================
//apps\mobile\src\features\company\finance\settings\limit-approval\utils\limit-approval.config.ts
//===============================================================================================
import type { FinanceSettingField } from '../../shared/types/finance-setting.types';
export const LIMIT_APPROVAL_FIELDS: FinanceSettingField[] = [
  { key: 'role_id', label: 'Peran perusahaan', kind: 'select', required: true },
  { key: 'nominal', label: 'Batas nominal (Rp)', kind: 'number', placeholder: '0', required: true },
  { key: 'keterangan', label: 'Keterangan', kind: 'multiline', placeholder: 'Keterangan tambahan' },
];
