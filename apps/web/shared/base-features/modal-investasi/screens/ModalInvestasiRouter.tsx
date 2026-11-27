"use client";

import EmptyState from '@/components/ui/common/EmptyState';
import PageHeader from '@/components/ui/common/PageHeader';
import useDashboard from '@/app/dashboard/_core/useDashboard';
import CompanyCapitalScreen from './company/CompanyCapitalScreen';
import CooperativeEquityScreen from './cooperative/CooperativeEquityScreen';

export default function ModalInvestasiRouter() {
  const { company, loading } = useDashboard();
  const isCooperative = company?.company_type?.toLowerCase() === 'koperasi';

  if (loading) {
    return (
      <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
        <PageHeader title="Modal & Investasi" subtitle="Memuat konfigurasi keuangan perusahaan." className="mt-6" />
        <EmptyState title="Memuat data keuangan" description="Menyiapkan tampilan sesuai jenis badan usaha." variant="compact" />
      </div>
    );
  }

  return isCooperative ? <CooperativeEquityScreen /> : <CompanyCapitalScreen />;
}
