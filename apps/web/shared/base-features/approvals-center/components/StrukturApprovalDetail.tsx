"use client";

import { useEffect, useState } from "react";
import { BriefcaseBusiness, Building2, MapPin } from "lucide-react";

import axios from "@/lib/axios";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

type StrukturApprovalData = {
  jabatan_name?: string | null;
  jabatan_description?: string | null;
  company_name?: string | null;
  unit_usaha?: string | null;
  parent_id?: string | null;
};

function unwrap(payload: any) {
  return payload?.data?.data ?? payload?.data ?? payload;
}

export default function StrukturApprovalDetail({ posisiId }: { posisiId: string }) {
  const [data, setData] = useState<StrukturApprovalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    axios.get(`/company-hrd/struktur-posisi/${encodeURIComponent(posisiId)}`)
      .then((response) => { if (active) setData(unwrap(response.data)); })
      .catch((requestError) => {
        if (active) setError(requestError?.response?.data?.message || "Rincian Struktur belum dapat dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [posisiId]);

  if (loading) return <GlassCard className="h-32 animate-pulse bg-[var(--surface-soft)]" />;
  if (error || !data) {
    return <GlassCard className="p-5"><EmptyState variant="compact" icon={<Building2 size={24} />} title="Rincian Struktur belum tersedia" description={error || "Data penempatan tidak ditemukan."} /></GlassCard>;
  }

  const placement = data.unit_usaha || `${data.company_name || "Company"} · Kantor Pusat`;
  return (
    <section className="space-y-3" aria-label="Rincian pengajuan Struktur Organisasi">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SummaryCard icon={BriefcaseBusiness} title="Jabatan" value={data.jabatan_name || "Jabatan"} tone="info" variant="glass" iconStyle="soft" />
        <SummaryCard icon={Building2} title="Penempatan" value={data.unit_usaha ? "Unit Usaha" : "Kantor Pusat"} tone="success" variant="glass" iconStyle="soft" />
        <SummaryCard icon={MapPin} title="Company / Unit" value={placement} tone="warning" variant="glass" iconStyle="soft" />
      </div>
      {data.jabatan_description ? <GlassCard className="p-4"><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">Deskripsi Jabatan</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--fg)]">{data.jabatan_description}</p></GlassCard> : <GlassCard className="p-4"><EmptyState variant="compact" title="Tidak ada deskripsi tambahan" description="Pengajuan ini menempatkan jabatan pada unit yang dipilih." /></GlassCard>}
    </section>
  );
}
