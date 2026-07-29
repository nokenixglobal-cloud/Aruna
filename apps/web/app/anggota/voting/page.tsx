// ==============================================
// D:\aruna\apps\web\app\anggota\voting\page.tsx
// ==============================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ThumbsUp,
  ThumbsDown,
  Vote,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import BaseModal from "@/components/modals/BaseModal";

export default function AnggotaVotingPage() {
  const router = useRouter();

  const [rat, setRat] = useState<any>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmVote, setConfirmVote] = useState<"setuju" | "tidak" | null>(
    null
  );

  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetch(`${API}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setRat)
      .finally(() => setLoading(false));
  }, [API]);

  const submitVote = async () => {
    if (!confirmVote) return;

    await fetch(`${API}/koperasi/rat/voting`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vote: confirmVote }),
    });

    setVoted(true);
    setConfirmVote(null);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        Memuat data voting…
      </div>
    );
  }

  return (
    <div className="px-2 pb-28 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Voting RAT"
        subtitle="Pemungutan suara keputusan Rapat Anggota Tahunan"
        icon={<Vote size={24} />}
        className="mt-6"
      />

      {/* ================= BACK ================= */}
      <ActionButton
        icon={ArrowLeft}
        variant="ghost"
        onClick={() => router.back()}
      >
        Kembali
      </ActionButton>

      {/* ================= INFO ================= */}
      <GlassCard className="p-5">
        <ActionBar
          title="Informasi Voting"
          subtitle="Status RAT dan hak suara anggota"
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KeyValueRow label="Tahun Buku" value={rat?.tahun_buku ?? "-"} />
          <KeyValueRow
            label="Status RAT"
            value={rat?.legal?.terkunci ? "Selesai" : "Berlangsung"}
          />
          <KeyValueRow
            label="Status Voting Anda"
            value={voted ? "Sudah Memberikan Suara" : "Belum Voting"}
          />
        </div>
      </GlassCard>

      {/* ================= ACTION ================= */}
      <GlassCard className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ActionButton
            icon={ThumbsUp}
            variant="secondary"
            className="w-full justify-center"
            size="lg"
            disabled={voted || rat?.legal?.terkunci}
            onClick={() => setConfirmVote("setuju")}
          >
            Setuju
          </ActionButton>

          <ActionButton
            icon={ThumbsDown}
            variant="secondary"
            className="w-full justify-center"
            size="lg"
            disabled={voted || rat?.legal?.terkunci}
            onClick={() => setConfirmVote("tidak")}
          >
            Tidak Setuju
          </ActionButton>
        </div>
      </GlassCard>

      {/* ================= CONFIRM MODAL ================= */}
      <BaseModal
        open={!!confirmVote}
        onClose={() => setConfirmVote(null)}
        title="Konfirmasi Voting"
        icon={<CheckCircle2 className="text-emerald-500" />}
      >
        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
          Anda akan memberikan suara{" "}
          <b>{confirmVote === "setuju" ? "SETUJU" : "TIDAK SETUJU"}</b>
          .
          <br />
          Pilihan ini bersifat <b>final</b> dan tidak dapat diubah.
        </p>

        <div className="flex justify-end gap-3">
          <ActionButton
            variant="secondary"
            onClick={() => setConfirmVote(null)}
          >
            Batal
          </ActionButton>
          <ActionButton onClick={submitVote}>
            Ya, Kirim Suara
          </ActionButton>
        </div>
      </BaseModal>

      {/* ================= DONE STATE ================= */}
      {voted && (
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <CheckCircle2 size={16} />
            Terima kasih. Suara Anda telah tercatat secara resmi.
          </div>
        </GlassCard>
      )}
    </div>
  );
}