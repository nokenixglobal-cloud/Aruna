'use client';

import { ArrowLeftRight, BarChart3, Boxes, Trash2 } from 'lucide-react';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import type { AssetsDashboardData } from '../types/assets.types';

export default function AssetDashboardMetrics({ data }: { data: AssetsDashboardData }) {
  const value = data.assets.reduce((sum, asset) => sum + Number(asset.nilai_perolehan || 0), 0);
  return <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
    <SummaryCard icon={Boxes} label="Total Aset" value={data.assets.length} />
    <SummaryCard icon={ArrowLeftRight} label="Mutasi" value={data.movements.length} accent="blue" />
    <SummaryCard icon={Trash2} label="Disposal" value={data.disposals.length} accent="red" />
    <SummaryCard icon={BarChart3} label="Nilai Aset" value={`Rp ${value.toLocaleString('id-ID')}`} accent="emerald" />
  </div>;
}
