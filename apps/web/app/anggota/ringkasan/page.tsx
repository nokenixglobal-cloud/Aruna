// =====================================================
// D:\aruna\apps\web\app\anggota\ringkasan\page.tsx
// =====================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Landmark,
  FileText,
  CheckCircle2,
  Vote,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import QuickAction from "@/components/ui/buttons/QuickAction";

/* ================= TYPES ================= */

type Company = {
  company_name?: string;
  company_logo?: string | null;
  company_type?: string;
};

/* ================= MENU ================= */

const ANGGOTA_ACTIONS = [
  {
    label: "Absen RAT",
    href: "/anggota/absensi",
    icon: CheckCircle2,
    variant: "primary" as const,
  },
  {
    label: "Voting RAT",
    href: "/anggota/voting",
    icon: Vote,
    variant: "secondary" as const,
  },
  {
    label: "Dokumen RAT",
    href: "/anggota/dokumen",
    icon: FileText,
    variant: "secondary" as const,
  },
];

/* ================= COMPONENT ================= */

export default function AnggotaRingkasanPage() {
  const router = useRouter();

  const [summary, setSummary] = useState<any>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalSimpanan, setTotalSimpanan] = useState<number | null>(null);
  const [simpananSummary, setSimpananSummary] = useState<any>(null);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  useEffect(() => {
    Promise.all([
      fetch(`${API}/koperasi/rat/active`, {
        credentials: "include",
      }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API}/auth/user/me`, {
        credentials: "include",
      }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([rat, me]) => {
        setSummary(rat);
        setCompany(me?.user?.company ?? me?.company ?? null);
      })
      .finally(() => setLoading(false));
  }, [API]);

useEffect(() => {
  Promise.all([
    fetch(`${API}/koperasi/rat/active`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null)),

    fetch(`${API}/koperasi/simpanan/summary`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null)),

    fetch(`${API}/auth/user/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null)),
  ])
    .then(([rat, simpanan, me]) => {
      setSummary(rat);
      setSimpananSummary(simpanan); // ✅ INI YANG HILANG
      setCompany(me?.user?.company ?? me?.company ?? null);
    })
    .finally(() => setLoading(false));
}, [API]);


  const logoSrc = useMemo(() => {
    if (company?.company_logo) {
      return `${BASE_URL}/uploads/company-logo/${company.company_logo}`;
    }
    return "/company/logo-app.png";
  }, [company, BASE_URL]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        Memuat ringkasan koperasi…
      </div>
    );
  }

  return (
    <div className="px-2 pb-28 space-y-8">

      {/* ================= HERO ================= */}
      <div className="relative overflow-hidden rounded-3xl">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900" />
        <div className="relative z-10 p-6 flex items-center gap-5 text-white">
          <img
            src={logoSrc}
            alt="Logo Koperasi"
            className="w-14 h-14 rounded-xl bg-white p-2 object-contain"
          />
          <div className="min-w-0">
            <div className="text-xs tracking-widest uppercase opacity-70">
              {company?.company_type ?? "Koperasi"}
            </div>
            <div className="text-xl font-bold truncate">
              {company?.company_name ?? "Nama Koperasi"}
            </div>
            <div className="text-sm opacity-80">
              Dashboard Ringkasan Anggota
            </div>
          </div>
        </div>
      </div>

      {/* ================= STAT ================= */}
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">

  <StatCard
    title="Jumlah Anggota"
    value={summary?.jumlah_anggota_aktif ?? "-"}
    icon={Users}
  />

  <StatCard
    title="Total Simpanan Pokok"
    value={
      simpananSummary?.total_pokok
        ? `Rp ${simpananSummary.total_pokok.toLocaleString("id-ID")}`
        : "-"
    }
  />

  <StatCard
    title="Total Simpanan Wajib"
    value={
      simpananSummary?.total_wajib
        ? `Rp ${simpananSummary.total_wajib.toLocaleString("id-ID")}`
        : "-"
    }
  />

  <StatCard
    title="Status RAT"
    value={
      summary?.status_rat === "draft"
        ? "Belum Disahkan"
        : summary?.status_rat === "berlangsung"
        ? "Sedang Berlangsung"
        : summary?.status_rat
        ? "Telah Disahkan"
        : "-"
    }
  />

</div>

{/* ================= INFORMASI RAPAT ANGGOTA ================= */}
<GlassCard className="p-6">
  <ActionBar
    title="Informasi Rapat Anggota Tahunan"
    subtitle="Status resmi pelaksanaan dan pengesahan RAT koperasi"
    icon={<Landmark size={18} />}
  />

  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">

    {/* PERIODE TAHUN BUKU */}
    <div className="space-y-2">
      <div className="text-xs uppercase tracking-wider text-slate-500">
        Periode Tahun Buku
      </div>
      <div className="text-2xl font-bold tracking-wide text-indigo-600">
        Tahun Buku {summary?.tahun_buku ?? "-"}
      </div>
    </div>

    {/* STATUS RAT */}
    <div className="space-y-2">
      <div className="text-xs uppercase tracking-wider text-slate-500">
        Status Rapat Anggota
      </div>
      <div
        className={`text-2xl font-bold tracking-wide ${
          summary?.status_rat === "draft"
            ? "text-yellow-600"
            : summary?.status_rat === "berlangsung"
            ? "text-blue-600"
            : "text-emerald-600"
        }`}
      >
        {summary?.status_rat === "draft"
          ? "Belum Disahkan"
          : summary?.status_rat === "berlangsung"
          ? "Sedang Berlangsung"
          : summary?.status_rat
          ? "Telah Disahkan"
          : "-"}
      </div>
    </div>

    {/* STATUS LEGAL */}
    <div className="space-y-2">
      <div className="text-xs uppercase tracking-wider text-slate-500">
        Status Legal & Pengesahan
      </div>
      <div
        className={`text-2xl font-bold tracking-wide ${
          summary?.legal?.terkunci
            ? "text-emerald-600"
            : "text-slate-400"
        }`}
      >
        {summary?.legal?.terkunci
          ? "Resmi & Sah"
          : "Belum Disahkan"}
      </div>
    </div>

  </div>
</GlassCard>

      {/* ================= AKSI ANGGOTA ================= */}
      <GlassCard className="p-5">
        <ActionBar
          title="Aksi Anggota"
          subtitle="Akses cepat partisipasi RAT"
        />

        <div className="mt-5 flex flex-wrap gap-3">
          {ANGGOTA_ACTIONS.map((a, i) => (
            <QuickAction
              key={a.href}
              href={a.href}
              icon={a.icon}
              label={a.label}
              variant={a.variant}
            />
          ))}
        </div>
      </GlassCard>

    </div>
  );
}