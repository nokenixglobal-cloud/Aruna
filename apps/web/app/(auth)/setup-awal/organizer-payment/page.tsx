//==================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\organizer-payment\page.tsx
//==================================================================================

"use client";

import { useRouter } from "next/navigation";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function OrganizerPaymentInfoPage() {
  const router = useRouter();

  return (
    <GlassCard className="w-full max-w-3xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col relative">

      {/* BACK */}
      <div className="absolute top-6 right-6">
        <IconAction
          variant="back"
          onClick={() => router.back()}
        />
      </div>

      {/* HEADER */}
      <PageHeader
        title="Aktivasi Akun Organizer"
        subtitle="Langkah verifikasi sebelum Anda dapat membuat event"
        centered
        className="mb-8"
      />

      {/* CONTENT */}
      <div className="flex-1 space-y-6">

        <div className="p-5 rounded-2xl bg-[var(--brand-primary-soft)] border border-[var(--brand-primary)] text-sm">
          Untuk menjadi <strong>Organizer resmi di platform Aruna</strong>,
          diperlukan proses aktivasi akun melalui sistem pembayaran sebagai
          bentuk komitmen layanan dan validasi penyelenggara.
        </div>

        <ul className="space-y-3 text-sm">
          <li>✔️ Aktivasi menggunakan <strong>deposit pendaftaran organizer</strong></li>
          <li>✔️ Deposit menjadi bagian dari <strong>biaya verifikasi sistem</strong></li>
          <li>✔️ Setelah pembayaran, data organizer akan melalui <strong>review admin</strong></li>
          <li>✔️ Event baru dapat dibuat setelah akun organizer disetujui</li>
        </ul>

        <div className="text-xs text-[var(--text-muted)] leading-relaxed">
          * Proses ini memastikan kualitas penyelenggara event, keamanan pengguna,
          serta profesionalitas layanan di dalam ekosistem Aruna.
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
