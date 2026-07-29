//====================================================================
// D:\aruna\apps\web\app\dashboard\inventory\stock-out\create\page.tsx
//====================================================================

'use client';

import PageHeader from '@/components/ui/common/PageHeader';
import GlassCard from '@/components/ui/cards/GlassCard';
import FormSection from '@/components/ui/forms/FormSection';
import SelectInput from '@/components/ui/forms/SelectInput';
import DatePicker from '@/components/ui/forms/DatePicker';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import CartTable from '@/components/ui/tables/CartTable';
import ActionBar from '@/components/ui/common/ActionBar';
import ActionButton from '@/components/ui/buttons/ActionButton';

export default function StockOutCreatePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tambah Stock Out"
        subtitle="Input pengeluaran barang"
      />

      <GlassCard>
        <FormSection title="Informasi Umum">
          <SelectInput label="Gudang" options={[]} />
          <DatePicker label="Tanggal Keluar" />
          <SelectInput label="Tujuan / Referensi" options={[]} />
          <TextAreaInput label="Catatan" />
        </FormSection>
      </GlassCard>

      <GlassCard>
        <FormSection
          title="Daftar Item"
          subtitle="Produk & varian yang dikeluarkan"
        >
          <CartTable
            columns={[
              { key: 'product', label: 'Produk' },
              { key: 'variant', label: 'Varian' },
              { key: 'available', label: 'Stok Tersedia' },
              { key: 'qty', label: 'Qty Keluar' },
            ]}
            data={[]}
          />
        </FormSection>
      </GlassCard>

      <ActionBar align="right">
        <ActionButton variant="secondary">Batal</ActionButton>
        <ActionButton variant="danger">Proses Stock Out</ActionButton>
      </ActionBar>
    </div>
  );
}
