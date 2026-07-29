//================================================================
// D:\aruna\apps\web\app\dashboard\inventory\stock-opname\page.tsx
//================================================================

'use client';

import PageHeader from '@/components/ui/common/PageHeader';
import ActionBar from '@/components/ui/common/ActionBar';
import QuickAction from '@/components/ui/buttons/QuickAction';
import SearchInput from '@/components/ui/forms/SearchInput';
import GlassCard from '@/components/ui/cards/GlassCard';
import SectionTitle from '@/components/ui/common/SectionTitle';
import CartTable from '@/components/ui/tables/CartTable';
import StatusPill from '@/components/ui/common/StatusPill';

export default function StockOpnamePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Opname"
        subtitle="Pemeriksaan fisik dan rekonsiliasi stok"
      />

      <ActionBar>
        <SearchInput placeholder="Cari opname / gudang" />
        <QuickAction
          label="Mulai Stock Opname"
          href="/dashboard/inventory/stock-opname/create"
        />
      </ActionBar>

      <GlassCard>
        <SectionTitle
          title="Riwayat Stock Opname"
          subtitle="Hasil pemeriksaan stok"
        />

        <CartTable
          columns={[
            { key: 'date', label: 'Tanggal' },
            { key: 'warehouse', label: 'Gudang' },
            { key: 'items', label: 'Item Dicek' },
            { key: 'difference', label: 'Selisih' },
            { key: 'status', label: 'Status' },
          ]}
          renderCell={{
            status: (v: string) => (
              <StatusPill
                label={v}
                status={v === 'Final' ? 'success' : 'warning'}
              />
            ),
          }}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}
