import { Landmark, TrendingUp, Wallet } from 'lucide-react';
import SummaryCard from '@/components/ui/cards/SummaryCard';

type Props = {
  totalModalAwal: number;
  totalInvestasi: number;
  totalInvestasiPemilik: number;
  totalKeseluruhan: number;
};

const formatRupiah = (value: number) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

export default function CompanyCapitalSummary({ totalModalAwal, totalInvestasi, totalInvestasiPemilik, totalKeseluruhan }: Props) {
  const cards = [
    ['Modal Awal', totalModalAwal, Wallet, 'blue'],
    ['Tambahan Modal', totalInvestasi, TrendingUp, 'emerald'],
    ['Investasi Pemilik', totalInvestasiPemilik, Landmark, 'cyan'],
    ['Total Modal & Investasi', totalKeseluruhan, Landmark, 'indigo'],
  ] as const;

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([title, value, icon, accent]) => (
        <SummaryCard key={title} title={title} value={formatRupiah(value)} icon={icon} accent={accent} />
      ))}
    </section>
  );
}
