//============================================================
// apps\web\app\dashboard\(company)\keuangan\pemasukan\page.tsx
//============================================================

"use client";

import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  CardSimIcon,
  ArrowUpCircle,
  List,
  Repeat,
  BarChart3,
  Plus,
} from "lucide-react";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import PageHeader from "@/components/ui/common/PageHeader";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function DashboardPemasukan() {
  const base = "/dashboard/keuangan/pemasukan";
  const [total, setTotal] = useState(0);
  const [methods, setMethods] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(
          "/company/accounting/income-records/summary"
        );

        setTotal(Number(res.data.total || 0));
        setMethods(res.data.methods || []);
      } catch (e) {
        console.error("FETCH PEMASUKAN SUMMARY ERROR", e);
      }
    })();
  }, []);


  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Dashboard Pemasukan"
        subtitle="Ringkasan pendapatan & arus masuk perusahaan"
        icon={<CardSimIcon size={24} />}
        className="mt-8"
        actions={
          <div className="flex gap-2 flex-wrap">
            <Link href={`${base}/tambah`}>
              <ActionButton
                label="Pemasukan"
                variant="secondary"
                icon={<Plus size={20} />}
              />
            </Link>

            <Link href={`${base}/list`}>
              <ActionButton
                label="Lihat Daftar"
                variant="outline"
                icon={<List size={16} />}
              />
            </Link>

            <Link href={`${base}/recurring`}>
              <ActionButton
                label="Berulang"
                variant="outline"
                icon={<Repeat size={16} />}
              />
            </Link>

            <Link href={`${base}/analitik`}>
              <ActionButton
                label="Analitik"
                variant="outline"
                icon={<BarChart3 size={16} />}
              />
            </Link>
          </div>
        }
      />

      {/* STAT */}
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard
          title="Total Bulan Ini"
          value={`Rp ${total.toLocaleString("id-ID")}`}
          icon={<TrendingUp size={18} />}
          variant="success"
        />
        {methods.map((m, i) => (
          <StatCard
            key={i}
            title={m.name}
            value={`Rp ${Number(m.total).toLocaleString("id-ID")}`}
            icon={<CreditCard size={18} />}
            color="blue"
          />
        ))}
      </div>


      {/* INFO */}
      <GlassCard>
        <div className="text-sm text-gray-600 dark:text-gray-300">
          Pemasukan akan otomatis:
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Menambah saldo di Kas & Bank</li>
            <li>Masuk laporan Arus Kas</li>
            <li>Membentuk Jurnal Akuntansi</li>
            <li>Meningkatkan Laba perusahaan</li>
          </ul>
        </div>
      </GlassCard>

    </div>
  );
}
