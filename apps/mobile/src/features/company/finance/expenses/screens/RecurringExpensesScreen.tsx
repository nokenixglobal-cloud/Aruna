import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { ExpenseModuleLayout } from '../components';

export function RecurringExpensesScreen() {
  return <ExpenseModuleLayout title="Pengeluaran Berulang" subtitle="Jadwal transaksi berkala seperti gaji, sewa, atau langganan.">
    <AppEmptyState title="Belum ada jadwal berulang" description="Versi web belum menyediakan data atau form jadwal. Jadwal transaksi berkala akan ditampilkan di sini saat fitur penjadwalan tersedia." />
  </ExpenseModuleLayout>;
}
