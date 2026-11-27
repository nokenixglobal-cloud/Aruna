'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CalendarClock, ChartNoAxesCombined, CircleDollarSign, FileWarning, Landmark } from 'lucide-react';

import ActionButton from '@/components/ui/buttons/ActionButton';
import GlassCard from '@/components/ui/cards/GlassCard';
import BaseModal from '@/components/modals/BaseModal';
import EmptyState from '@/components/ui/common/EmptyState';
import PageHeader from '@/components/ui/common/PageHeader';
import DataTable, { type DataTableColumn } from '@/components/ui/forms/DataTable';
import TextInput from '@/components/ui/forms/TextInput';

import { DepreciationSummary } from '../components';
import { useAssetDepreciation } from '../hooks/useAssetDepreciation';
import type { AssetDepreciationRow } from '../types/asset-depreciation.types';
import {
  depreciationStatusLabel,
  depreciationStatusTone,
  formatDepreciationCurrency,
  formatDepreciationDate,
  formatDepreciationPeriod,
} from '../utils/asset-depreciation.utils';

type DepreciationTableRow = AssetDepreciationRow & {
  acquisitionLabel: string;
  costLabel: string;
  monthlyLabel: string;
  accumulatedLabel: string;
  bookValueLabel: string;
  statusLabel: string;
};

export default function AssetDepreciationScreen() {
  const workspace = useAssetDepreciation();
  const [selectedAsset, setSelectedAsset] = useState<AssetDepreciationRow | null>(null);

  const rows = useMemo<DepreciationTableRow[]>(() => (workspace.data?.rows ?? []).map((row) => ({
    ...row,
    acquisitionLabel: formatDepreciationDate(row.tanggal_perolehan),
    costLabel: formatDepreciationCurrency(row.nilai_perolehan),
    monthlyLabel: formatDepreciationCurrency(row.penyusutan_periode),
    accumulatedLabel: formatDepreciationCurrency(row.akumulasi_penyusutan),
    bookValueLabel: formatDepreciationCurrency(row.nilai_buku),
    statusLabel: depreciationStatusLabel(row.status),
  })), [workspace.data?.rows]);

  const columns: DataTableColumn<DepreciationTableRow>[] = [
    { key: 'nama_aset', label: 'Nama Aset', width: 200, render: (row) => <span className="font-semibold text-[var(--fg)]">{row.nama_aset}</span> },
    { key: 'kategori', label: 'Kategori', width: 155, render: (row) => row.kategori || '—' },
    { key: 'acquisitionLabel', label: 'Tanggal Perolehan', width: 135 },
    { key: 'costLabel', label: 'Nilai Perolehan', width: 155, align: 'right' },
    { key: 'monthlyLabel', label: 'Penyusutan Periode', width: 160, align: 'right', cellClassName: 'font-semibold text-[var(--primary)]' },
    { key: 'accumulatedLabel', label: 'Akumulasi', width: 150, align: 'right' },
    { key: 'bookValueLabel', label: 'Nilai Buku', width: 145, align: 'right', cellClassName: 'font-bold' },
    {
      key: 'statusLabel',
      label: 'Status',
      width: 170,
      render: (row) => <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${depreciationStatusTone(row.status)}`}>{row.statusLabel}</span>,
    },
  ];

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Penyusutan Aset"
        subtitle="Tinjau estimasi beban penyusutan dan nilai buku aset tetap perusahaan per periode."
        icon={<ChartNoAxesCombined size={23} />}
        className="mt-6"
      />

      <GlassCard className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div className="max-w-2xl">
          <h2 className="flex items-center gap-2 text-sm font-bold"><CalendarClock size={17} className="text-[var(--primary)]" />Periode Penyusutan</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih bulan untuk melihat estimasi penyusutan dari daftar aset yang telah diregistrasi.</p>
        </div>
        <div className="w-full sm:max-w-[240px]">
          <TextInput label="Bulan" type="month" value={workspace.period} onChange={(value) => workspace.setPeriod(String(value))} />
        </div>
      </GlassCard>

      {workspace.error ? (
        <GlassCard className="p-5">
          <EmptyState title="Data penyusutan belum dapat dimuat" description={workspace.error} icon={<FileWarning size={34} />} actionLabel="Muat Ulang" onAction={() => void workspace.reload()} variant="compact" />
        </GlassCard>
      ) : (
        <>
          {workspace.data && <DepreciationSummary summary={workspace.data.summary} />}

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-blue-500/15 bg-blue-500/5 px-4 py-3.5 text-xs leading-5 text-[var(--text-soft)]">
              <CircleDollarSign size={18} className="mt-0.5 shrink-0 text-blue-600" />
              <p><strong className="text-[var(--fg)]">Dasar hitung:</strong> garis lurus, satu bulan penuh mulai bulan perolehan sampai masa manfaat habis. Periksa kebijakan akuntansi perusahaan sebelum memakai hasil sebagai angka final.</p>
            </div>
            {workspace.data?.summary.excluded_count ? (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3.5 text-xs leading-5 text-amber-800">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p><strong>{workspace.data.summary.excluded_count} aset</strong> belum masuk perhitungan. Lihat status dan alasan pada daftar, lalu lengkapi data aset bila perlu.</p>
              </div>
            ) : null}
          </div>

          <GlassCard className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Jadwal Penyusutan · {formatDepreciationPeriod(workspace.period)}</h2>
                <p className="mt-1 text-xs text-[var(--text-soft)]">Nilai diambil dari data induk aset; klik baris untuk melihat rincian perhitungannya.</p>
              </div>
              {workspace.data && <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-soft)]">{rows.length} aset</span>}
            </div>

            {!workspace.loading && rows.length === 0 ? (
              <EmptyState title="Belum ada aset terdaftar" description="Daftarkan aset tetap melalui Aset & Fasilitas. Aset sewa tidak masuk ke jadwal penyusutan." variant="compact" />
            ) : (
              <DataTable
                columns={columns}
                data={rows}
                loading={workspace.loading}
                getRowKey={(row) => row.id}
                onRowClick={(row) => setSelectedAsset(row)}
                minWidth={1320}
                headerVariant="theme"
                emptyText="Belum ada data penyusutan."
              />
            )}
          </GlassCard>

          <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-5 text-amber-800">
            <AlertTriangle size={17} className="mt-0.5 shrink-0" />
            <p>Ini adalah pratinjau perhitungan. Hasil belum dibukukan sebagai jurnal beban penyusutan karena modul jurnal umum belum tersedia.</p>
          </div>
        </>
      )}

      <BaseModal
        open={Boolean(selectedAsset)}
        onClose={() => setSelectedAsset(null)}
        title="Rincian Penyusutan Aset"
        subtitle={selectedAsset ? selectedAsset.nama_aset : undefined}
        icon={<Landmark size={19} />}
        size="md"
        footer={<ActionButton variant="outline" onClick={() => setSelectedAsset(null)}>Tutup</ActionButton>}
      >
        {selectedAsset && (
          <div className="space-y-3">
            <Detail label="Kategori" value={selectedAsset.kategori || '—'} />
            <Detail label="Tanggal perolehan" value={formatDepreciationDate(selectedAsset.tanggal_perolehan)} />
            <Detail label="Nilai perolehan" value={formatDepreciationCurrency(selectedAsset.nilai_perolehan)} />
            <Detail label="Nilai residu" value={formatDepreciationCurrency(selectedAsset.nilai_residu)} />
            <Detail label="Masa manfaat" value={selectedAsset.masa_manfaat > 0 ? `${selectedAsset.masa_manfaat} tahun` : 'Belum diatur'} />
            <Detail label="Metode" value={selectedAsset.metode_depresiasi} />
            <Detail label="Penyusutan periode ini" value={formatDepreciationCurrency(selectedAsset.penyusutan_periode)} highlight />
            <Detail label="Penyusutan per tahun" value={formatDepreciationCurrency(selectedAsset.penyusutan_tahunan)} />
            <Detail label="Akumulasi penyusutan" value={formatDepreciationCurrency(selectedAsset.akumulasi_penyusutan)} />
            <Detail label="Nilai buku" value={formatDepreciationCurrency(selectedAsset.nilai_buku)} highlight />
            <Detail label="Status" value={depreciationStatusLabel(selectedAsset.status)} />
            {selectedAsset.reason && <p className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-xs leading-5 text-[var(--text-soft)]">{selectedAsset.reason}</p>}
            {selectedAsset.included_in_schedule && (
              <p className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-3 text-xs leading-5 text-[var(--text-soft)]">
                Dasar garis lurus: (nilai perolehan − nilai residu) ÷ (masa manfaat × 12 bulan). Perhitungan bulan penuh dimulai pada bulan perolehan.
              </p>
            )}
          </div>
        )}
      </BaseModal>
    </div>
  );
}

function Detail({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] pb-2"><span className="text-xs text-[var(--text-soft)]">{label}</span><span className={`max-w-[65%] break-words text-right text-sm font-semibold ${highlight ? 'text-[var(--primary)]' : 'text-[var(--fg)]'}`}>{value}</span></div>;
}
