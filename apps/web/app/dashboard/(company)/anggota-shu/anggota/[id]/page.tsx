//=========================================================
// apps\web\app\dashboard\anggota-shu\anggota\[id]\page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  User,
  X,
  Repeat,
  Wallet,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

type SimpananRow = { tanggal: string; jenis: string; nominal: number };
type SHURow = { periode: string; jumlah: number; status: string };

export default function DetailAnggotaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [anggota, setAnggota] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [riwayat, setRiwayat] = useState([]);

  const dokumenList: string[] = (() => {
    const raw = anggota?.dokumen_formulir;

    if (!raw) return [];

    // kalau sudah array
    if (Array.isArray(raw)) return raw;

    // kalau string "{}" → kosong
    if (raw === "{}") return [];

    // kalau string PostgreSQL array → parse manual
    if (typeof raw === "string") {
      return raw
        .replace(/{|}/g, "")
        .split(",")
        .map((s) => s.trim().replace(/^"|"$/g, ""))
        .filter(Boolean);
    }

    return [];
  })();  

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota/${id}`,
          { credentials: "include" }
        );
        const json = await res.json();
        setAnggota(json);

        const saldoRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/anggota/${id}/saldo`,
          { credentials: "include" }
        );
        const saldoJson = await saldoRes.json();
        setAnggota((prev: any) => ({ ...prev, ...saldoJson }));

        const r = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/anggota/${id}`,
          { credentials: "include" }
        );
        setRiwayat(await r.json());
        
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const simpananColumns: TableColumn<any>[] = [
    {
      key: "tanggal",
      label: "Tanggal",
      width: "140px",
      render: (r) => new Date(r.tanggal).toLocaleDateString("id-ID"),
    },
    {
      key: "jenis_simpanan",
      label: "Jenis Simpanan",
      render: (r) =>
        r.jenis_simpanan.charAt(0).toUpperCase() +
        r.jenis_simpanan.slice(1),
    },
    {
      key: "debit",
      label: "Debit",
      align: "right",
      render: (r) => (
        <>Rp {Number(r.debit || 0).toLocaleString("id-ID")}</>
      ),
    },
    {
      key: "kredit",
      label: "Kredit",
      align: "right",
      render: (r) => (
        <>Rp {Number(r.kredit || 0).toLocaleString("id-ID")}</>
      ),
    },
  ];

  const shuColumns: TableColumn<SHURow>[] = [
    { key: "periode", label: "Periode" },
    {
      key: "jumlah",
      label: "Jumlah SHU",
      align: "right",
      render: (r) => <>Rp {r.jumlah.toLocaleString("id-ID")}</>,
    },
    { key: "status", label: "Status" },
  ];

  if (loading) return <div className="p-10 text-center">Memuat data...</div>;
  if (!anggota) return <div className="p-10 text-center">Data tidak ditemukan</div>;
  


  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title={`Detail Anggota — ${anggota.nama}`}
        subtitle="Informasi lengkap keanggotaan & finansial"
        icon={<User size={22} />}
        actions={
          <div className="flex gap-2">
            {anggota.status === "aktif" && (
              <>
                <ActionButton
                  variant="secondary"
                  onClick={() =>
                    window.open(
                      `/dashboard/anggota-shu/anggota/${id}/kartu`,
                      "_blank"
                    )
                  }
                >
                  Cetak Kartu Anggota
                </ActionButton>

                <ActionButton
                  variant="outline"
                  onClick={() =>
                    window.open(
                      `/dashboard/anggota-shu/anggota/${id}/kartu-simpanan`,
                      "_blank"
                    )
                  }
                >
                  Cetak Kartu Simpanan
                </ActionButton>
              </>
            )}

            <ActionButton
              icon={X}
              variant="outline"
              onClick={() => router.back()}
            >
              Tutup
            </ActionButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Status" 
          value={anggota.status} 
          icon={<ShieldCheck 
          size={18} />} 
        />
        
        <StatCard 
          title="Total Simpanan" 
          value={`Rp ${(anggota?.total_simpanan || 0).toLocaleString("id-ID")}`}
          icon={<Wallet 
          size={18} />} 
        />

        <StatCard 
          title="SHU Berjalan" 
          value="Rp 0" 
          icon={<TrendingUp 
          size={18} />} 
        />
        <StatCard 
          title="Hak SHU" 
          value={anggota.hak_shu ? "Aktif" : "Nonaktif"} 
          icon={<ShieldCheck size={18} />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">

          <GlassCard>
            <ActionBar title="Identitas Anggota" />
              <div className="flex items-center gap-6 mb-4">
                {anggota.foto && (
                  <img
                    src={anggota.foto}
                    alt="Foto Anggota"
                    className="w-28 h-28 rounded-xl object-cover border border-slate-200"
                  />
                )}

                <div>
                  <div className="text-lg font-semibold">{anggota.nama}</div>
                  <div className="text-sm text-slate-500">ID: {anggota.nomor_anggota}</div>
                </div>
              </div>            
            <div className="mt-4 space-y-2">
              <KeyValueRow label="Nama Lengkap" value={anggota.nama} />
              <KeyValueRow label="No. ID Anggota" value={anggota.nomor_anggota} />              
              <KeyValueRow label="NIK" value={anggota.nik} />
              <KeyValueRow label="Jenis Kelamin" value={anggota.jenis_kelamin} />
              <KeyValueRow label="Tanggal Bergabung" value={anggota.tanggal_gabung} />
              <KeyValueRow label="Jenis Keanggotaan" value={anggota.jenis_keanggotaan} />
              <KeyValueRow label="Alamat Jalan" value={anggota.alamat} />
              <KeyValueRow label="Desa" value={anggota?.desa_name || "-"} />
              <KeyValueRow label="Kecamatan" value={anggota?.kecamatan_name || "-"} />
              <KeyValueRow label="Kabupaten" value={anggota?.kabupaten_name || "-"} />
              <KeyValueRow label="Provinsi" value={anggota?.provinsi_name || "-"} />          
            </div>
          </GlassCard>


          <GlassCard>
            <ActionBar title="Dokumen Anggota" />

            <div className="mt-4 space-y-2">

              {/* ================= DOKUMEN LIST ================= */}
              {dokumenList.length > 0 ? (
                dokumenList.map((doc: string, i: number) => {
                  const fileName = doc.split("/").pop();

                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40"
                    >
                      <span className="text-sm truncate max-w-[70%]">{fileName}</span>

                      <a
                        href={doc}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="text-emerald-600 hover:text-emerald-700 hover:underline text-sm font-semibold"
                      >
                        Download
                      </a>
                    </div>
                  );
                })
              ) : (
                <div className="text-sm text-slate-500 italic">
                  Belum ada dokumen yang diunggah.
                </div>
              )}

              {/* ================= CATATAN ADMIN (SELALU TAMPIL) ================= */}
              <div className="mt-6 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1">
                  Catatan Administratif
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {anggota?.catatan_admin?.trim()
                    ? anggota.catatan_admin
                    : "Belum ada catatan administratif"}
                </div>
              </div>

            </div>
          </GlassCard>

          <GlassCard>
            <ActionBar
              title="Riwayat Simpanan"
            />
            <div className="mt-4">
              <CartTable
                columns={simpananColumns}
                data={riwayat}
                striped
                hoverable
                onRowClick={(row) =>
                  router.push(
                    `/dashboard/anggota-shu/anggota/${id}/simpanan/${row.jenis_simpanan}/${row.id}`
                  )
                }
              />
            </div>
          </GlassCard>

          <GlassCard>
            <ActionBar 
              title="Riwayat SHU" 
            />
          
            <CartTable 
              columns={shuColumns} 
              data={[]} 
              striped 
              hoverable 
            />
          </GlassCard>
        </div>

        <div className="space-y-6">
          <GlassCard>
            <SummaryCard title="Status Sistem" value="" icon={<ShieldCheck size={18} />} />
            <TotalsSection items={[
              { label: "Status Anggota", value: anggota.status },
              { label: "Hak SHU", value: anggota.hak_shu ? "Aktif" : "Nonaktif" },
              { label: "Mutasi Terakhir", value: "Anggota Masuk" },
            ]} />
          </GlassCard>

          <GlassCard>
            <ActionButton
              full
              icon={<Repeat size={16} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/mutasi")
              }
            >
              Ajukan Mutasi Anggota
            </ActionButton>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
