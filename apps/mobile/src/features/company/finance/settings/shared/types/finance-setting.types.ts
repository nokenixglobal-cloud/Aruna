//=======================================================================================
//apps\mobile\src\features\company\finance\settings\shared\types\finance-setting.types.ts
//=======================================================================================
export type FinanceSettingRecord = {
  id: string;
  name: string;
  description: string;
  summary: string;
  isActive: boolean;
  raw: Record<string, unknown>;
};

export type FinanceSettingOption = { value: string; label: string };
export type FinanceSettingValues = Record<string, string>;
export type FinanceSettingField = {
  key: string;
  label: string;
  placeholder?: string;
  kind?: 'text' | 'number' | 'multiline' | 'select';
  required?: boolean;
  options?: FinanceSettingOption[];
  helperText?: string;
};

export type FinanceSettingWorkspace = {
  items: FinanceSettingRecord[];
  options: FinanceSettingOption[];
  loading: boolean;
  refreshing: boolean;
  saving: boolean;
  error: string;
  reload: (quiet?: boolean) => Promise<void>;
  setError: (value: string) => void;
  save: (id: string | undefined, values: FinanceSettingValues) => Promise<void>;
  toggle: (id: string, active: boolean, password?: string) => Promise<void>;
};
