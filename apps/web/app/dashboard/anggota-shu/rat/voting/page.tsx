//================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\rat\voting\page.tsx
//================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Lock,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import BaseModal from "@/components/modals/BaseModal";

type Agenda = {
  id: string;
  judul: string;
  deskripsi?: string;
  hasil: {
    setuju: number;
    tidak_setuju: number;
    abstain: number;
    total: number;
  };
  suara_saya?: "setuju" | "tidak_setuju" | "abstain";
};

export default function RATVotingPage() {
  const router = useRouter();
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [selected, setSelected] = useState<{
    agendaId: string;
    pilihan: "setuju" | "tidak_setuju" | "abstain";
  } | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/voting`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => setAgendas(res.data || []));
  }, []);

  const submitVote = async () => {
    if (!selected) return;

    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/voting/pilih`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selected),
      }
    );

    location.reload();
  };

  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Voting RAT"
        subtitle="Pengambilan keputusan resmi anggota"
        className="mt-8"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }        
      />

      {agendas.map((agenda, i) => (
        <GlassCard key={agenda.id}>
          <ActionBar
            title={`${i + 1}. ${agenda.judul}`}
            subtitle={agenda.deskripsi}
          />

          {/* HASIL */}
          <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
            <Result icon={CheckCircle2} label="Setuju" value={agenda.hasil.setuju} />
            <Result icon={XCircle} label="Tidak Setuju" value={agenda.hasil.tidak_setuju} />
            <Result icon={MinusCircle} label="Abstain" value={agenda.hasil.abstain} />
          </div>

          {/* VOTING */}
          <div className="mt-6 flex gap-3">
            {agenda.suara_saya ? (
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <Lock size={14} /> Suara kamu: <b>{agenda.suara_saya}</b>
              </div>
            ) : (
              <>
                <VoteButton label="Setuju" onClick={() =>
                  setSelected({ agendaId: agenda.id, pilihan: "setuju" })
                } />
                <VoteButton label="Tidak Setuju" onClick={() =>
                  setSelected({ agendaId: agenda.id, pilihan: "tidak_setuju" })
                } />
                <VoteButton label="Abstain" onClick={() =>
                  setSelected({ agendaId: agenda.id, pilihan: "abstain" })
                } />
              </>
            )}
          </div>
        </GlassCard>
      ))}

      {/* KONFIRMASI */}
      <BaseModal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Konfirmasi Voting"
      >
        <p className="text-sm mb-4">
          Pilihan kamu <b>tidak bisa diubah</b> setelah dikirim.
        </p>
        <div className="flex justify-end gap-3">
          <ActionButton variant="secondary" onClick={() => setSelected(null)}>
            Batal
          </ActionButton>
          <ActionButton onClick={submitVote}>
            Ya, Kirim Suara
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

function VoteButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <ActionButton size="sm" variant="secondary" onClick={onClick}>
      {label}
    </ActionButton>
  );
}

function Result({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={16} />
      <span>{label}: {value}</span>
    </div>
  );
}