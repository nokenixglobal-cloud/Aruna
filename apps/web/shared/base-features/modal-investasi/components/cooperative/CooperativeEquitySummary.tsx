import { Landmark, TrendingUp, Wallet } from 'lucide-react';
import SummaryCard from '@/components/ui/cards/SummaryCard';

type Props = {
  principal: number;
  mandatory: number;
  voluntary: number;
  total: number;
};

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

export default function CooperativeEquitySummary({ principal, mandatory, voluntary, total }: Props) {
  const cards = [
    ['Simpanan Pokok', principal, Wallet, 'emerald'],
    ['Simpanan Wajib', mandatory, TrendingUp, 'cyan'],
    ['Simpanan Sukarela', voluntary, Landmark, 'blue'],
    ['Total Ekuitas Anggota', total, Landmark, 'indigo'],
  ] as const;

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([title, value, icon, accent]) => (
        <SummaryCard key={title} title={title} value={formatRupiah(value)} icon={icon} accent={accent} />
      ))}
    </section>
  );
}
