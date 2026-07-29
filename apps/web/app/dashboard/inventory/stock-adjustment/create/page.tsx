//===========================================================================
// D:\aruna\apps\web\app\dashboard\inventory\stock-adjustment\create\page.tsx
//===========================================================================

'use client';

import PageHeader from '@/components/ui/common/PageHeader';
import GlassCard from '@/components/ui/cards/GlassCard';
import FormSection from '@/components/ui/forms/FormSection';
import SelectInput from '@/components/ui/forms/SelectInput';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import CartTable from '@/components/ui/tables/CartTable';
import ActionBar from '@/components/ui/common/ActionBar';
import ActionButton from '@/components/ui/buttons/ActionButton';

export default function StockAdjustmentCreatePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Buat Stock Adjustment"
        subtitle="Penyesuaian stok berdasarkan kondisi aktual"
      />

      <GlassCard>
        <FormSection title="Informasi Adjustment">
          <SelectInput label="Gudang" options={[]} />
          <SelectInput label="Alasan Adjustment" options={[]} />
          <TextAreaInput label="Catatan" />
        </FormSection>
      </GlassCard>

      <GlassCard>
        <FormSection
          title="Penyesuaian Item"
          subtitle="Edit stok secara langsung"
        >
          <CartTable
            columns={[
              { key: 'product', label: 'Produk' },
              { key: 'variant', label: 'Varian' },
              { key: 'current', label: 'Stok Saat Ini' },
              { key: 'adjusted', label: 'Stok Baru' },
              { key: 'diff', label: 'Selisih' },
            ]}
            data={[]}
          />
        </FormSection>
      </GlassCard>

      <ActionBar align="right">
        <ActionButton variant="secondary">Batal</ActionButton>
        <ActionButton variant="primary">Simpan Adjustment</ActionButton>
      </ActionBar>
    </div>
  );
}
