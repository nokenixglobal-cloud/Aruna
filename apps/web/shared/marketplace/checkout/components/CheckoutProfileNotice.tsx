//============================================================
//apps\web\shared\marketplace\checkout\components\CheckoutProfileNotice.tsx
//============================================================

import { MapPin, UserRound } from "lucide-react";
import Link from "next/link";

export default function CheckoutProfileNotice({ missingFields }: { missingFields: string[] }) {
  if (!missingFields.length) return null;
  return <section role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
    <div className="flex items-start gap-3"><UserRound className="mt-0.5 shrink-0" size={20} /><div>
      <h2 className="font-bold">Lengkapi profil sebelum checkout</h2>
      <p className="mt-1 text-sm">Data berikut belum tersedia: {missingFields.join(", ")}. Lengkapi biodata dan alamat pengiriman agar informasi pesanan sesuai data Anda.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white" href="/profile/data-diri"><UserRound size={16} /> Lengkapi biodata</Link>
        <Link className="inline-flex items-center gap-2 rounded-xl border border-amber-400 px-4 py-2.5 text-sm font-semibold" href="/profile/data-diri/alamat-pengiriman?mode=manage"><MapPin size={16} /> Atur alamat pengiriman</Link>
      </div>
    </div></div>
  </section>;
}
