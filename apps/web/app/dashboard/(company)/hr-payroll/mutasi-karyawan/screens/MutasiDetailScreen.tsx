"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, CalendarDays, FileText, MapPin, UserRound } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import MutasiDetailRow from "../components/MutasiDetailRow";
import MutasiStatusPill from "../components/MutasiStatusPill";
import { useMutasiDetail } from "../hooks/useMutasiDetail";
import { formatMutasiDate } from "../utils/mutasi";

export default function MutasiDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const { data, loading, error, reload } = useMutasiDetail(id);
  const goBack = () => router.push("/dashboard/hr-payroll/mutasi-karyawan");

  return (
    <div className="space-y-5 px-4 pb-10 text-[var(--fg)] md:px-6">
      <PageHeader title="Detail Mutasi Karyawan" subtitle="Rincian perubahan jabatan dan penempatan yang diajukan." icon={BriefcaseBusiness} backButton={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={goBack}>Kembali</ActionButton>} actions={data ? <MutasiStatusPill status={data.status} /> : undefined} />
      {loading ? <GlassCard className="p-6 text-center text-sm text-[var(--text-soft)]">Memuat detail mutasi…</GlassCard> : error || !data ? (
        <EmptyState title="Detail mutasi belum dapat dimuat" description={error || "Data mutasi tidak ditemukan."} action={<ActionButton size="sm" onClick={() => void reload()}>Coba Lagi</ActionButton>} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.65fr)]">
          <GlassCard className="p-4">
            <div className="mb-2 flex items-center gap-3 border-b border-[var(--border-soft)] pb-4"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><UserRound size={19} /></span><div><h2 className="text-base font-bold">{data.nama || data.employee_name || "Karyawan"}</h2><p className="text-xs text-[var(--text-soft)]">Informasi perubahan yang diajukan</p></div></div>
            <MutasiDetailRow icon={UserRound} label="Email" value={data.email} />
            <MutasiDetailRow icon={BriefcaseBusiness} label="Jabatan" value={`${data.jabatan_lama_name || "—"} → ${data.jabatan_baru_name || "—"}`} />
            <MutasiDetailRow icon={MapPin} label="Penempatan" value={`${data.penempatan_lama_name || "—"} → ${data.penempatan_baru_name || "—"}`} />
            <MutasiDetailRow icon={CalendarDays} label="Tanggal Pengajuan" value={formatMutasiDate(data.created_at)} />
          </GlassCard>
          <GlassCard className="h-fit space-y-3 p-4">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><FileText size={17} /></span><h2 className="text-sm font-bold">Alasan Mutasi</h2></div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--text-soft)]">{data.alasan?.trim() || "Tidak ada alasan yang dicantumkan."}</p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
