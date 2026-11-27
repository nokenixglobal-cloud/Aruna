"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock, Plus } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

export default function RecurringIncomePage() {
  const router = useRouter();

  return (
    <div className="space-y-6 px-2 pb-32 text-[var(--fg)]">
      <PageHeader
        title="Pemasukan Berulang"
        subtitle="Kelola penerimaan yang dijadwalkan secara berkala."
        icon={<CalendarClock size={24} />}
        gradient
        className="mt-6"
        actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/dashboard/keuangan/pemasukan")}>Pemasukan</ActionButton>}
      />

      <EmptyState
        title="Pencatatan berkala belum tersedia"
        description="Pemasukan terjadwal belum dikonfigurasi. Untuk menjaga saldo tetap akurat, transaksi hanya dicatat setelah dana benar-benar diterima."
        action={<ActionButton variant="outline" onClick={() => router.push("/dashboard/keuangan/pemasukan")}>Kembali ke Pemasukan</ActionButton>}
      />

      <StickyActionCard
        icon={<Plus size={17} />}
        title="Catat Penerimaan"
        description="Untuk saat ini, penerimaan nonoperasional dapat dicatat manual ketika sudah diterima."
        action={<ActionButton icon={Plus} onClick={() => router.push("/dashboard/keuangan/pemasukan/tambah")}>Catat Pemasukan</ActionButton>}
      />
    </div>
  );
}
