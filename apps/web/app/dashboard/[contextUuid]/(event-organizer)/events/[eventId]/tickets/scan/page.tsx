//===========================================================
// apps\web\app\dashboard\organizer\events\[eventId]\tickets\scan\page.tsx
//===========================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ScanLine, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function TicketScanPage() {
  const router = useRouter();
  const [ticketCode, setTicketCode] = useState("");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  const handleCheckIn = () => {
    if (!ticketCode) return;
    // simulasi validasi tiket
    setStatus(ticketCode === "VIP123" ? "valid" : "invalid");
  };

  return (
    <main className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Scan Check-In Pengunjung"
        subtitle="Validasi tiket pengunjung saat masuk ke area event"
        icon={<ScanLine size={16} />}
        gradient
        className="mt-5"
        actions={
          <QuickAction
            label="Kembali"
            icon={ArrowLeft}
            onClick={() => router.back()}
          />
        }
      />

      {/* ================= SCAN AREA ================= */}
      <GlassCard className="p-8 space-y-8">

        <SectionTitle
          title="Pemindaian Tiket"
          subtitle="Masukkan kode tiket atau gunakan scanner QR"
        />

        <div className="grid md:grid-cols-2 gap-8 items-end">
          <TextInput
            label="Kode Tiket"
            placeholder="Masukkan atau scan kode tiket"
            value={ticketCode}
            onChange={(e: any) => setTicketCode(e.target.value)}
          />

          <QuickAction
            label="Validasi Tiket"
            icon={ScanLine}
            primary
            onClick={handleCheckIn}
          />
        </div>

        {/* ================= STATUS RESULT ================= */}
        {status === "valid" && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600">
            <CheckCircle2 size={20} />
            Tiket valid. Pengunjung dapat masuk.
          </div>
        )}

        {status === "invalid" && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600">
            <XCircle size={20} />
            Tiket tidak valid atau sudah digunakan.
          </div>
        )}

      </GlassCard>

      {/* ================= INFO ================= */}
      <GlassCard className="p-5 text-sm text-gray-600 dark:text-gray-400">
        Sistem akan mencatat waktu check-in secara otomatis saat tiket dinyatakan valid.
      </GlassCard>

    </main>
  );
}
