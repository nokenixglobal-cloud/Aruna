//=====================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\page.tsx
//=====================================================================

"use client";

import { useEffect, useState } from "react";
import { Briefcase, Users, GitBranch, Building2 } from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

type Posisi = {
  id: string;
  jabatan: {
    id: string;
    name: string;
    level: number;
  };
  unit_usaha?: string | null;

  // ✅ TAMBAHKAN INI
  approval_status?: "pending" | "approved" | "rejected";
};

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

const unwrap = (r: any) => r?.data ?? r;

async function getPosisi(): Promise<Posisi[]> {
  const r = await fetch(`${API}/company-hrd/struktur-posisi`, {
    credentials: "include",
  });
  if (!r.ok) return [];
  return unwrap(await r.json()) || [];
}

export default function JabatanStrukturPage() {
  const router = useRouter();
  const [posisi, setPosisi] = useState<Posisi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPosisi()
      .then(setPosisi)
      .finally(() => setLoading(false));
  }, []);

  /* ================= GROUP PER UNIT ================= */

  const grouped = posisi.reduce((acc: any, item) => {
    const key = item.unit_usaha || "PUSAT";

    if (!acc[key]) acc[key] = [];
    acc[key].push(item);

    return acc;
  }, {});

  /* ================= UI ================= */

 return (
  <div className="px-2 pb-24 space-y-6">
    <PageHeader
      title="Jabatan & Struktur"
      subtitle="Struktur organisasi perusahaan berdasarkan unit usaha"
      className="mt-8"
      actions={
        <div className="flex gap-2">
          <ActionButton
            variant="secondary"
            icon={Users}
            onClick={() =>
              router.push(
                "/dashboard/hr-payroll/jabatan-struktur/jabatan",
              )
            }
          >
            Master Jabatan
          </ActionButton>

          <ActionButton
            variant="primary"
            icon={Briefcase}
            onClick={() =>
              router.push(
                "/dashboard/hr-payroll/jabatan-struktur/struktur",
              )
            }
          >
            Kelola Struktur
          </ActionButton>
        </div>
      }
    />

    {/* ================= LOADING ================= */}
    {loading && (
      <GlassCard className="py-12 text-center text-gray-500">
        Memuat struktur organisasi...
      </GlassCard>
    )}

    {/* ================= EMPTY ================= */}
    {!loading && posisi.length === 0 && (
      <EmptyState
        icon={<GitBranch />}
        title="Belum Ada Struktur"
        description="Tambahkan posisi untuk mulai membangun organisasi."
        actionLabel="Tambah Struktur"
        onAction={() =>
          router.push(
            "/dashboard/hr-payroll/jabatan-struktur/struktur",
          )
        }
      />
    )}

    {/* ================= LIST PER UNIT ================= */}
    {!loading &&
      Object.entries(grouped).map(([unit, items]: any) => (
        <GlassCard
          key={unit}
          className="space-y-5 border border-white/10"
        >
          {/* HEADER UNIT */}
          <div className="flex items-center gap-3 border-b pb-3">
            <Building2 size={20} className="text-teal-500" />
            <h3 className="font-bold text-lg">
              {unit === "PUSAT"
                ? "Manajemen Pusat"
                : unit}
            </h3>
          </div>

          {/* LIST POSISI */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((p: Posisi) => (
              <div
                key={p.id}
                className="rounded-xl border p-4 bg-white/50 dark:bg-white/5 hover:shadow transition"
              >
                {/* NAMA JABATAN */}
                <p className="font-semibold text-gray-800 dark:text-gray-200">
                  {p.jabatan?.name}
                </p>

                {/* LEVEL */}
                <p className="text-sm text-gray-500 mt-1">
                  Level {p.jabatan?.level}
                </p>

                {/* STATUS APPROVAL */}
                <div className="mt-2 text-xs font-medium">
                  {p.approval_status === "approved" && (
                    <span className="text-green-600">
                      ● Approved
                    </span>
                  )}

                  {p.approval_status === "pending" && (
                    <span className="text-yellow-600">
                      ● Menunggu Approval
                    </span>
                  )}

                  {p.approval_status === "rejected" && (
                    <span className="text-red-600">
                      ● Ditolak
                    </span>
                  )}

                  {!p.approval_status && (
                    <span className="text-gray-400">
                      ● Belum Diajukan
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
  </div>
);
}