//=======================================================================================
//apps\mobile\src\features\company\finance\settings\shared\utils\finance-setting.utils.ts
//=======================================================================================
export function unwrapList<T = Record<string, unknown>>(payload: any): T[] {
  let data = payload;
  for (let index = 0; index < 3; index += 1) {
    if (Array.isArray(data)) return data as T[];
    if (!data || typeof data !== 'object') return [];
    data = data.data ?? data.items ?? data.results;
  }
  return Array.isArray(data) ? data as T[] : [];
}

export function settingCurrency(value: unknown) {
  return `Rp ${Number(value ?? 0).toLocaleString('id-ID')}`;
}

export function recordToValues(raw: Record<string, any>, fields: { key: string }[]) {
  const aliases: Record<string, string[]> = {
    account_name: ['account_name', 'accountName'], account_code: ['account_code', 'accountCode'], account_type: ['account_type', 'accountType'],
    bank_name: ['bank_name', 'bankName'], account_number: ['account_number', 'accountNumber'], account_holder_name: ['account_holder_name', 'accountHolderName'],
    role_id: ['role_id', 'roleId'], is_active: ['is_active', 'isActive'],
  };
  return Object.fromEntries(fields.map(({ key }) => [key, String((aliases[key] ?? [key]).map((alias) => raw?.[alias]).find((value) => value !== undefined && value !== null) ?? (key === 'account_type' ? 'KAS' : key === 'category' ? 'PPN' : ''))]));
}
