//=========================================================//
// D:\aruna\apps\web\app\dashboard\anggota-shu\shu\page.tsx
//=========================================================//

"use client";

import { useEffect, useState } from "react";
import { Wallet, Calculator, History } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

export default function ShuPage() {
  const [rat, setRat] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH SHU (SUMBER: RAT AKTIF) ================= */
  useEffect(() => {
    const fetchRat = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/active`,
          { credentials: "include" }
        );

        if (!res.ok) {
          setRat(null);
          return;
        }

        const json = await res.json();
        setRat(json);
      } catch {
        setRat(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRat();
  }, []);

  /* ================= HELPERS ================= */
  const rupiah = (value?: number) =>
    typeof value === "number"
      ? `Rp ${value.toLocaleString("id-ID")}`
      : "-";

  const totalSHU = rat?.shu?.total ?? 0;
  const shuDibagi =
    (rat?.shu?.jasa_anggota ?? 0) +
    (rat?.shu?.pengurus ?? 0);
  const sisaSHU = rat?.shu?.cadangan ?? 0;

  /* ================= RENDER ================= */
  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Sisa Hasil Usaha (SHU)"
        subtitle="Kelola perhitungan dan pembagian SHU anggota"
        icon={<Wallet size={24} />}
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Wallet}
          label="Total SHU"
          value={rupiah(totalSHU)}
          accent="emerald"
        />
        <SummaryCard
          icon={Calculator}
          label="SHU Dibagi"
          value={rupiah(shuDibagi)}
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Sisa SHU"
          value={rupiah(sisaSHU)}
          accent="amber"
        />
        <SummaryCard
          icon={History}
          label="Tahun Buku"
          value={rat?.tahun_buku ?? "-"}
          accent="cyan"
        />
      </div>

      {/* ================= QUICK ACCESS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InteractiveCard
          title="Perhitungan SHU"
          description="Atur dasar & parameter perhitungan SHU"
          icon={<Calculator size={20} />}
          href="/dashboard/anggota-shu/shu/perhitungan"
        />
        <InteractiveCard
          title="Riwayat SHU"
          description="Arsip pembagian SHU per tahun buku"
          icon={<History size={20} />}
          href="/dashboard/anggota-shu/shu/riwayat"
        />
      </div>

    </div>
  );
}