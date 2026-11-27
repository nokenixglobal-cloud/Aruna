//===================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipAddPage.tsx
//===================================================================================================
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, ArrowLeft } from 'lucide-react';
import dayjs from 'dayjs';
import useDashboard from '@/app/dashboard/_core/useDashboard';
import PageHeader from '@/components/ui/common/PageHeader';
import ActionButton from '@/components/ui/buttons/ActionButton';
import TextInput from '@/components/ui/forms/TextInput';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import DatePicker from '@/components/ui/forms/DatePicker';
import { createCompanyOwner } from '../services/companyOwnership.service';

export default function CompanyOwnershipAddPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { company } = useDashboard();
  const companyId = company?.company_uuid;
  const [name, setName] = useState('');
  const [identityNumber, setIdentityNumber] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [address, setAddress] = useState('');
  const [npwp, setNpwp] = useState('');
  const isValid = name.trim().length > 2 && /^\d{16}$/.test(identityNumber) && birthDate !== '' && (!npwp || /^\d{16}$/.test(npwp));

  const handleSave = async () => {
    if (!isValid || !companyId) return;
    setLoading(true);
    try {
      await createCompanyOwner(companyId, { name, identityNumber, birthPlace, birthDate, address, npwp });
      router.push('/dashboard/company-profile/kepemilikan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader title="Tambah Pemilik Perusahaan" subtitle="Data identitas pemilik saham (orang)" icon={<Users size={24} />} className="mt-6" actions={<ActionButton variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>Kembali</ActionButton>} />
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-black/20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <TextInput label="Nama Lengkap" value={name} onChange={(value) => setName(String(value))} required />
            <TextInput label="No. NIK" type="text" inputMode="numeric" maxLength={16} value={identityNumber} onChange={(value) => setIdentityNumber(String(value).replace(/\D/g, '').slice(0, 16))} helperText="Wajib 16 digit angka." required />
            <TextInput label="Tempat Lahir" value={birthPlace} onChange={(value) => setBirthPlace(String(value))} />
            <DatePicker label="Tanggal Lahir" value={birthDate} onChange={(value) => setBirthDate(value ? dayjs(value).format('YYYY-MM-DD') : '')} />
          </div>
          <div className="space-y-4">
            <TextInput label="NPWP" type="text" inputMode="numeric" maxLength={16} value={npwp} onChange={(value) => setNpwp(String(value).replace(/\D/g, '').slice(0, 16))} helperText="16 digit angka tanpa titik atau strip." />
            <TextAreaInput label="Alamat" value={address} onChange={(value) => setAddress(String(value))} required />
          </div>
        </div>
        <div className="flex gap-2 pt-4">
          <ActionButton variant="outline" onClick={() => router.back()}>Batal</ActionButton>
          <ActionButton variant="primary" loading={loading} disabled={!isValid} onClick={handleSave}>Simpan Data Pemilik</ActionButton>
        </div>
      </div>
    </div>
  );
}
