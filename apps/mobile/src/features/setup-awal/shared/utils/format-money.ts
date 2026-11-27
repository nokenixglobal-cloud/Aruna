//================================================================
//apps\mobile\src\features\setup-awal\shared\utils\format-money.ts
//================================================================

export function formatSetupMoney(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}
