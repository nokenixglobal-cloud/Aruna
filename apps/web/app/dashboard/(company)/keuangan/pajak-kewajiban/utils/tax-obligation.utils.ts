export function formatTaxCurrency(value: number) { return `Rp ${Number(value || 0).toLocaleString('id-ID')}`; }
export function formatTaxDate(value?: string | null) { if (!value) return 'Belum diatur'; const date = new Date(`${String(value).slice(0, 10)}T00:00:00`); return Number.isNaN(date.getTime()) ? 'Belum diatur' : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }); }
export function taxStatusLabel(value: string) { return value === 'PAID' ? 'Lunas' : value === 'OVERDUE' ? 'Jatuh tempo' : 'Belum dibayar'; }
