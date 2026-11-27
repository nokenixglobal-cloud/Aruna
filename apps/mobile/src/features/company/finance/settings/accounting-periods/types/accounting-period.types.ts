export type AccountingPeriod = {
  id: string;
  year: number;
  month: number;
  label?: string | null;
  status: 'open' | 'closed' | 'prepared' | string;
  note?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
};

export type AccountingPeriodUiStatus = {
  label: string;
  tone: 'active' | 'closed' | 'future';
};
