//==================================================================================
// D:\aruna\apps\web\components\company\units\inventory\stock-import\StockImport.tsx
//==================================================================================


'use client';

import PageHeader from '@/components/ui/common/PageHeader';
import GlassCard from '@/components/ui/cards/GlassCard';
import SectionTitle from '@/components/ui/common/SectionTitle';
import FormSection from '@/components/ui/forms/FormSection';
import UploadField from '@/components/ui/forms/UploadField';
import SelectInput from '@/components/ui/forms/SelectInput';
import CartTable from '@/components/ui/tables/CartTable';
import ActionBar from '@/components/ui/common/ActionBar';
import ActionButton from '@/components/ui/buttons/ActionButton';
import StatusPill from '@/components/ui/common/StatusPill';

export default function StockImport() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Import"
        subtitle="Import data stok massal (CSV / Excel)"
      />

      {/* Upload */}
      <GlassCard>
        <FormSection title="Upload File">
          <UploadField
            label="File Stok"
            description="Format CSV / XLSX sesuai template"
          />
          <SelectInput
            label="Gudang"
            options={[]}
          />
          <SelectInput
            label="Tipe Import"
            options={[
              { label: 'Stock In', value: 'IN' },
              { label: 'Stock Out', value: 'OUT' },
              { label: 'Adjustment', value: 'ADJUSTMENT' },
            ]}
          />
        </FormSection>
      </GlassCard>

      {/* Preview */}
      <GlassCard>
        <SectionTitle
          title="Preview Data"
          subtitle="Validasi sebelum diproses"
        />

        <CartTable
          columns={[
            { key: 'row', label: '#' },
            { key: 'product', label: 'Produk' },
            { key: 'variant', label: 'Varian' },
            { key: 'warehouse', label: 'Gudang' },
            { key: 'qty', label: 'Qty' },
            { key: 'status', label: 'Status' },
          ]}
          renderCell={{
            status: (v: string) => (
              <StatusPill
                label={v}
                status={v === 'Valid' ? 'success' : 'danger'}
              />
            ),
          }}
          data={[]}
        />
      </GlassCard>

      {/* Actions */}
      <ActionBar align="right">
        <ActionButton variant="secondary">Download Template</ActionButton>
        <ActionButton variant="primary">Proses Import</ActionButton>
      </ActionBar>
    </div>
  );
}
