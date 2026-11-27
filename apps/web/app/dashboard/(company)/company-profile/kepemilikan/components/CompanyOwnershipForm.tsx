//================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipForm.tsx
//================================================================================================
"use client";

import dayjs from 'dayjs';
import {
  CalendarDays,
  Fingerprint,
  Hash,
  House,
  MapPin,
  UserRound,
} from 'lucide-react';
import TextInput from '@/components/ui/forms/TextInput';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import DatePicker from '@/components/ui/forms/DatePicker';
import type { CompanyOwnerFieldChange, CompanyOwnerForm as FormData } from '../types/companyOwnership.types';

const formatNpwp = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  const groups = [
    digits.slice(0, 2),
    digits.slice(2, 5),
    digits.slice(5, 8),
    digits.slice(8, 9),
    digits.slice(9, 12),
    digits.slice(12, 16),
  ];

  let formatted = groups[0];
  if (groups[1]) formatted += `.${groups[1]}`;
  if (groups[2]) formatted += `.${groups[2]}`;
  if (groups[3]) formatted += `.${groups[3]}`;
  if (groups[4]) formatted += `-${groups[4]}`;
  if (groups[5]) formatted += `.${groups[5]}`;
  return formatted;
};

export default function CompanyOwnershipForm({ form, onChange }: { form: FormData; onChange: CompanyOwnerFieldChange }) {
  return (
    <div className="grid grid-cols-1 gap-5">
      <TextInput
        label="Nama Lengkap"
        placeholder="Masukkan nama lengkap pemilik"
        iconLeft={<UserRound size={16} />}
        value={form.name}
        onChange={(value) => onChange('name', String(value))}
        required
      />
      <TextInput
        label="No. NIK"
        placeholder="Masukkan 16 digit NIK"
        iconLeft={<Fingerprint size={16} />}
        type="text"
        inputMode="numeric"
        maxLength={16}
        value={form.identityNumber}
        onChange={(value) => onChange('identityNumber', String(value).replace(/\D/g, '').slice(0, 16))}
        helperText={`${form.identityNumber.length}/16 digit · NIK harus terdiri dari 16 angka.`}
        required
      />
      <TextInput
        label="Tempat Lahir"
        placeholder="Masukkan kota atau kabupaten"
        iconLeft={<MapPin size={16} />}
        value={form.birthPlace}
        onChange={(value) => onChange('birthPlace', String(value))}
      />
      <DatePicker
        label="Tanggal Lahir"
        placeholder="Pilih tanggal lahir"
        icon={<CalendarDays size={16} />}
        value={form.birthDate}
        onChange={(value) => onChange('birthDate', value ? dayjs(value).format('YYYY-MM-DD') : '')}
      />
      <TextInput
        label="NPWP"
        placeholder="__.___.___._-___.____"
        iconLeft={<Hash size={16} />}
        type="text"
        inputMode="numeric"
        maxLength={21}
        value={formatNpwp(form.npwp)}
        onChange={(value) => onChange('npwp', String(value).replace(/\D/g, '').slice(0, 16))}
        helperText="Masukkan 16 digit angka; titik dan tanda hubung diformat otomatis."
      />
      <TextAreaInput
        label="Alamat"
        placeholder="Masukkan alamat lengkap pemilik"
        iconLeft={<House size={16} />}
        value={form.address}
        onChange={(value) => onChange('address', String(value))}
      />
    </div>
  );
}
