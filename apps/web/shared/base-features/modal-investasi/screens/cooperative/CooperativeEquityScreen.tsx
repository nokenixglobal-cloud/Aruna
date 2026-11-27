"use client";

import { Landmark } from 'lucide-react';
import EmptyState from '@/components/ui/common/EmptyState';
import PageHeader from '@/components/ui/common/PageHeader';
import CooperativeEquitySummary from '../../components/cooperative/CooperativeEquitySummary';
import CooperativeEquityTable from '../../components/cooperative/CooperativeEquityTable';
import useCooperativeEquity from '../../hooks/useCooperativeEquity';

export default function CooperativeEquityScreen() {
  const equity = useCooperativeEquity();

  return (
    <div className="space-y-6 px-2 pb-28 text-[var(--fg)]">
      <PageHeader
        title="Ekuitas Koperasi"
        subtitle="Pantau simpanan pokok, wajib, dan sukarela anggota yang dicatat melalui modul Simpanan."
        icon={<Landmark size={24} />}
        className="mt-6"
      />

      <CooperativeEquitySummary
        principal={equity.totals.principal}
        mandatory={equity.totals.mandatory}
        voluntary={equity.totals.voluntary}
        total={equity.totals.total}
      />

      {equity.error && !equity.loading ? (
        <EmptyState
          title="Data ekuitas belum dapat dimuat"
          description={equity.error}
          actionLabel="Muat Ulang"
          onAction={() => void equity.load()}
        />
      ) : !equity.loading && equity.transactions.length === 0 ? (
        <EmptyState
          title="Belum ada ekuitas anggota"
          description="Setoran anggota akan muncul setelah dicatat melalui modul Simpanan."
        />
      ) : (
        <CooperativeEquityTable items={equity.transactions} loading={equity.loading} />
      )}
    </div>
  );
}
