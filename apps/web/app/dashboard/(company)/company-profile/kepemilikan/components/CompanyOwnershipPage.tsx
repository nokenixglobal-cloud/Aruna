//================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipPage.tsx
//================================================================================================
"use client";

import PageHeader from '@/components/ui/common/PageHeader';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import StickyActionCard from '@/components/ui/cards/StickyActionCard';
import EmptyState from '@/components/ui/common/EmptyState';
import { RotateCcw, Save, UserRound, UserRoundPlus } from 'lucide-react';
import useDashboard from '@/app/dashboard/_core/useDashboard';
import useCompanyOwnership from '../hooks/useCompanyOwnership';
import CompanyOwnershipDeleteModal from './CompanyOwnershipDeleteModal';
import CompanyOwnershipEmptyState from './CompanyOwnershipEmptyState';
import CompanyOwnershipForm from './CompanyOwnershipForm';
import CompanyOwnershipTable from './CompanyOwnershipTable';
import { isCompanyOwnerFormComplete } from '../utils/companyOwnership.utils';

export default function CompanyOwnershipPage() {
  const { user, loading: dashboardLoading } = useDashboard();
  const ownership = useCompanyOwnership(user?.company_id ?? undefined);
  const isEmpty = !ownership.loading && ownership.data.length === 0;

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader className="mt-6" />

      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
            <UserRound size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--fg)]">Daftar Pemilik Perusahaan</h2>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Persentase kepemilikan tiap pemilik dihitung otomatis.</p>
          </div>
        </div>

        {dashboardLoading || ownership.loading ? (
          <EmptyState title="Memuat data kepemilikan" description="Data pemilik perusahaan sedang dimuat." variant="compact" />
        ) : ownership.error ? (
          <EmptyState title="Data kepemilikan belum dapat dimuat" description={ownership.error} actionLabel="Muat Ulang" onAction={ownership.reload} variant="compact" />
        ) : isEmpty ? (
          <CompanyOwnershipEmptyState />
        ) : (
          <CompanyOwnershipTable data={ownership.data} loading={ownership.loading} onDelete={ownership.openDelete} />
        )}
      </section>

      {!dashboardLoading && !!user?.company_id && <StickyActionCard
        icon={<UserRoundPlus size={18} />}
        title="Data Kepemilikan"
        description="Tambahkan identitas pemilik sekaligus porsi saham yang dimiliki."
        action={<ActionButton icon={UserRoundPlus} onClick={ownership.openCreate}>Tambah Pemilik</ActionButton>}
      />}

      <Drawer
        open={ownership.formOpen}
        onClose={ownership.closeForm}
        title="Tambah Pemilik"
        description="Tambahkan data pemilik atau pemegang saham perusahaan."
        size="lg"
        footer={(
          <div className="grid w-full grid-cols-2 gap-3">
            <ActionButton icon={RotateCcw} fullWidth variant="outline" onClick={ownership.closeForm} disabled={ownership.saving}>Batal</ActionButton>
            <ActionButton icon={Save} fullWidth variant="primary" onClick={ownership.submit} loading={ownership.saving} disabled={!isCompanyOwnerFormComplete(ownership.form)}>Simpan</ActionButton>
          </div>
        )}
      >
        {ownership.formError && <p role="alert" className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">{ownership.formError}</p>}
        <CompanyOwnershipForm form={ownership.form} onChange={ownership.updateField} />
      </Drawer>

      <CompanyOwnershipDeleteModal open={!!ownership.targetId} loading={ownership.deleteLoading} error={ownership.deleteError} onClose={ownership.closeDelete} onConfirm={ownership.remove} />
    </div>
  );
}
