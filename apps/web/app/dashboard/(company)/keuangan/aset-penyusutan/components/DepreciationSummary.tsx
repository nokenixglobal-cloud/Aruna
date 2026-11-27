'use client';

import { Banknote, Boxes, ChartNoAxesCombined, Landmark } from 'lucide-react';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import type { AssetDepreciationSummary } from '../types/asset-depreciation.types';
import { formatDepreciationCurrency } from '../utils/asset-depreciation.utils';

export default function DepreciationSummary({ summary }: { summary: AssetDepreciationSummary }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard title="Beban Penyusutan Periode" value={formatDepreciationCurrency(summary.period_depreciation)} icon={Banknote} accent="blue" />
      <SummaryCard title="Akumulasi Penyusutan" value={formatDepreciationCurrency(summary.accumulated_depreciation)} icon={ChartNoAxesCombined} accent="indigo" />
      <SummaryCard title="Nilai Buku Aset" value={formatDepreciationCurrency(summary.book_value)} icon={Landmark} accent="emerald" />
      <SummaryCard title="Aset dalam Jadwal" value={`${summary.asset_count} aset`} icon={Boxes} accent="cyan" />
    </div>
  );
}
