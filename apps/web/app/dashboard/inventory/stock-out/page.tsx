//=============================================================
// D:\aruna\apps\web\app\dashboard\inventory\stock-out\page.tsx
//=============================================================

'use client';

import PageHeader from '@/components/ui/common/PageHeader';
import ActionBar from '@/components/ui/common/ActionBar';
import QuickAction from '@/components/ui/buttons/QuickAction';
import SearchInput from '@/components/ui/forms/SearchInput';
import GlassCard from '@/components/ui/cards/GlassCard';
import SectionTitle from '@/components/ui/common/SectionTitle';
import CartTable from '@/components/ui/tables/CartTable';
import StatusPill from '@/components/ui/common/StatusPill';

export default function StockOutPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Out"
        subtitle="Pengeluaran barang dari inventory"
      />

      <ActionBar>
        <SearchInput placeholder="Cari produk / order / referensi" />
        <QuickAction
          label="Tambah Stock Out"
          href="/dashboard/inventory/stock-out/create"
        />
      </ActionBar>

      <GlassCard>
        <SectionTitle
          title="Daftar Stock Out"
          subtitle="Riwayat barang keluar"
        />

        <CartTable
          columns={[
            { key: 'date', label: 'Tanggal' },
            { key: 'reference', label: 'Referensi' },
            { key: 'warehouse', label: 'Gudang' },
            { key: 'items', label: 'Item' },
            { key: 'qty', label: 'Total Qty' },
            { key: 'status', label: 'Status' },
          ]}
          renderCell={{
            status: (v: string) => (
              <StatusPill label={v} status="danger" />
            ),
          }}
          data={[]}
        />
      </GlassCard>
    </div>
  );
}
