//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutActions.tsx
//============================================================

import { ShieldCheck, ShoppingBag } from "lucide-react";
import QuickAction from '@/components/ui/buttons/QuickAction';

export default function CheckoutActions({ error, submitting, disabled, disabledReason, orderCount, hasAssembled = false }: {
  error: string;
  submitting: boolean;
  disabled: boolean;
  disabledReason?: string;
  orderCount: number;
  hasAssembled?: boolean;
}) {
  return <div className="space-y-3">
    {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600">{error}</p>}
    {hasAssembled && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-[var(--text-soft)]">Tahap ini hanya mengajukan konfirmasi ongkos kirim kepada penjual. Anda belum membayar; pesanan baru dapat dilanjutkan setelah tarif ongkir disetujui.</p>}
    <QuickAction
      type="submit"
      variant="primary"
      size="lg"
      fullWidth
      icon={ShoppingBag}
      label={submitting ? (hasAssembled ? "Mengirim permintaan..." : "Membuat pesanan...") : hasAssembled ? "Ajukan Konfirmasi Ongkir" : `Buat ${orderCount > 1 ? `${orderCount} pesanan` : "pesanan"}`}
      loading={submitting}
      disabled={disabled}
    />
    {disabled && disabledReason && <p role="status" className="text-center text-xs text-amber-700">{disabledReason}</p>}
    <p className="flex items-center justify-center gap-2 text-center text-xs text-[var(--text-soft)]"><ShieldCheck size={15} />{hasAssembled ? "Pesanan menunggu penawaran ongkir dari penjual." : "Pesanan dibuat dengan status menunggu pembayaran."}</p>
  </div>;
}
