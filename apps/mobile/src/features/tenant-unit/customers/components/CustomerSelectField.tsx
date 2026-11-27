//=================================================================================
//apps\mobile\src\features\tenant-unit\customers\components\CustomerSelectField.tsx
//=================================================================================
import { useMemo } from 'react';
import { AppSearchableSelect, type AppSelectOption } from '@/components/ui/forms/AppSearchableSelect';
import type { Customer } from '../types/customer.types';

type Props = {
  customers: Customer[];
  selectedCustomer?: Customer | null;
  loading?: boolean;
  error?: string;
  onSelect: (customer: Customer | null) => void;
};

export function CustomerSelectField({ customers, selectedCustomer, loading = false, error, onSelect }: Props) {
  const options = useMemo<AppSelectOption[]>(() => [
    { value: '', label: 'Tanpa customer', description: 'Lanjutkan transaksi tanpa memilih customer terdaftar.' },
    ...customers.map((customer) => ({
      value: customer.id,
      label: customer.name,
      description: [customer.phone, customer.email, customer.address].filter(Boolean).join(' · ') || customer.code || 'Customer terdaftar',
    })),
  ], [customers]);

  const helperText = error || (loading
    ? 'Memuat customer…'
    : selectedCustomer
      ? [selectedCustomer.phone, selectedCustomer.email].filter(Boolean).join(' · ') || 'Customer dipilih'
      : 'Cari berdasarkan nama, email, atau nomor HP.');

  return <AppSearchableSelect
    label="Customer"
    placeholder={loading ? 'Memuat customer…' : 'Pilih atau cari customer'}
    searchPlaceholder="Ketik nama, email, atau HP…"
    emptyMessage="Customer tidak ditemukan. Coba nama, email, atau nomor HP lain."
    helperText={helperText}
    error={error}
    options={options}
    value={selectedCustomer?.id ?? ''}
    disabled={loading}
    onValueChange={(value) => onSelect(value ? customers.find((customer) => customer.id === value) ?? null : null)}
  />;
}
