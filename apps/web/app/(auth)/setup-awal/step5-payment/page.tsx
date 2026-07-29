//======================================================================
// D:\aruna\apps\web\app\(public)\user\setup-awal\step5-payment\page.tsx
//======================================================================

"use client";

import { useRouter } from "next/navigation";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function PaymentInfoPage() {
  const router = useRouter();

  return (
    <GlassCard className="w-full max-w-3xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">

      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() => router.push("/setup-awal/step4-pricing")}
        />
      </div>

      <PageHeader
        title="Aktivasi Dashboard Premium"
        subtitle="Langkah terakhir sebelum dashboard bisnis Anda aktif"
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-6">

        {/* INFO UTAMA */}
        <div
          className="
            p-5 rounded-2xl
            bg-[var(--brand-primary-soft)]
            border border-[var(--brand-primary)]
            text-sm
          "
        >
          Untuk mulai menggunakan <strong>Dashboard Premium Aruna</strong>,
          diperlukan proses <strong>aktivasi akun</strong> melalui sistem pembayaran
          yang aman dan terverifikasi.
        </div>

        {/* DETAIL */}
        <ul className="space-y-3 text-sm">
          <li>✔️ Aktivasi menggunakan <strong>sistem deposit awal</strong></li>
          <li>✔️ Saldo deposit dapat digunakan sebagai <strong>saldo operasional</strong></li>
          <li>✔️ Setelah pembayaran, akun akan melalui <strong>verifikasi admin</strong></li>
          <li>✔️ Proses ini <strong>hanya dilakukan satu kali</strong></li>
        </ul>

        {/* CATATAN */}
        <div className="text-xs text-[var(--text-muted)] leading-relaxed">
          * Aktivasi ini bertujuan untuk memastikan keamanan sistem,
          validitas usaha, serta kesiapan layanan premium yang akan digunakan.
        </div>

      </div>

      {/* ACTION */}
      <div className="pt-8">
        <ActionButton
          className="w-full"
          onClick={() =>
            router.push("/setup-awal/step5-payment/method")
          }
        >
          Lanjutkan ke Metode Pembayaran →
        </ActionButton>
      </div>

    </GlassCard>
  );
}
