//=====================================================================
// D:\aruna\apps\web\components\company\koperasi\BukuSimpananLedger.tsx
//=====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

/* ================= TYPES ================= */

type Company = {
  company_name?: string;
  company_logo?: string | null;
  company_type?: string;
  company_address?: string;
};

type Anggota = {
  id: string;
  nama: string;
  nomor_anggota: string;
  status?: string;
  tanggal_gabung?: string;
};

type SimpananRow = {
  id: string;
  tanggal: string;
  jenis_simpanan: string;
  debit?: number;
  kredit?: number;
  saldo?: number;
  periode_bulan?: string;
};

type Props = {
  anggotaId: string;
  title?: string;
};

/* ================= COMPONENT ================= */

export default function BukuSimpanan({
  anggotaId,
  title = "Buku Simpanan Anggota",
}: Props) {
  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  const [anggota, setAnggota] = useState<Anggota | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [rows, setRows] = useState<SimpananRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!anggotaId) return;

    setLoading(true);

    Promise.all([
      fetch(`${API}/koperasi/anggota/${anggotaId}`, {
        credentials: "include",
      }).then((r) => r.json()),

      fetch(`${API}/koperasi/simpanan/anggota/${anggotaId}/ledger`, {
        credentials: "include",
      }).then((r) => r.json()),

      fetch(`${API}/auth/user/me`, {
        credentials: "include",
      }).then((r) => r.json()),
    ])
      .then(([a, r, me]) => {
        setAnggota(a);
        setRows(r || []);
        setCompany(me.user?.company ?? me.company ?? null);
      })
      .finally(() => setLoading(false));
  }, [anggotaId, API]);

  const logoSrc = useMemo(() => {
    if (company?.company_logo) {
      return `${BASE_URL}/uploads/company-logo/${company.company_logo}`;
    }
    return "/company/logo-app.png";
  }, [company, BASE_URL]);

  const totalSaldo = useMemo(() => {
    if (!rows.length) return 0;
    return rows[rows.length - 1]?.saldo ?? 0;
  }, [rows]);

  if (loading) {
    return (
      <div className="py-10 text-center text-slate-500">
        Memuat buku simpanan…
      </div>
    );
  }

  if (!anggota) {
    return (
      <div className="py-10 text-center text-red-500">
        Data tidak tersedia
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow">
      {/* ================= HEADER ================= */}
      <div className="flex items-start justify-between border-b pb-6 mb-6">
        <div className="flex items-center gap-4">
          <img
            src={logoSrc}
            alt="Logo Company"
            className="w-14 h-14 object-contain"
          />
          <div>
            <div className="text-sm font-bold uppercase">
              {company?.company_type} {company?.company_name}
            </div>
            <div className="text-xs tracking-[0.35em] uppercase text-indigo-700 font-semibold mt-1">
              {title}
            </div>
            {company?.company_address && (
              <div className="text-xs text-slate-500 mt-1">
                {company.company_address}
              </div>
            )}
          </div>
        </div>

        <div className="text-right text-sm">
          <div className="font-semibold">{anggota.nama}</div>
          <div className="tracking-widest text-xs mt-1">
            {anggota.nomor_anggota}
          </div>
          {anggota.tanggal_gabung && (
            <div className="text-xs mt-1 text-slate-500">
              Aktif sejak{" "}
              {dayjs(anggota.tanggal_gabung).format("DD MMM YYYY")}
            </div>
          )}
          {anggota.status && (
            <div className="text-xs mt-1 italic text-slate-500">
              Status: {anggota.status}
            </div>
          )}
        </div>
      </div>

      {/* ================= INFO ================= */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border">
          <div className="text-xs text-slate-500">Status Anggota</div>
          <div className="font-semibold mt-1">{anggota.status}</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border">
          <div className="text-xs text-slate-500">Tanggal Cetak</div>
          <div className="font-semibold mt-1">
            {dayjs().format("DD MMM YYYY")}
          </div>
        </div>
      </div>

{/* ================= TABLE ================= */}
<div className="overflow-y-auto max-h-[168px] border border-slate-200 rounded-lg">
  <table className="w-full text-sm">
    <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10">
      <tr>
        <th className="border px-3 py-2 text-left">Tanggal</th>
        <th className="border px-3 py-2 text-left">Jenis Simpanan</th>
        <th className="border px-3 py-2 text-right">Debit (Rp)</th>
        <th className="border px-3 py-2 text-right">Kredit (Rp)</th>
        <th className="border px-3 py-2 text-right">Saldo (Rp)</th>
      </tr>
    </thead>

    <tbody>
      {rows.length === 0 && (
        <tr>
          <td
            colSpan={5}
            className="text-center py-6 text-slate-500 italic"
          >
            Belum ada transaksi simpanan
          </td>
        </tr>
      )}

      {rows.map((r, i) => (
        <tr
          key={r.id}
          className={i % 2 ? "bg-slate-50 dark:bg-slate-800/50" : ""}
        >
          <td className="border px-3 py-2">
            {dayjs(r.tanggal).format("DD/MM/YYYY")}
          </td>
<td className="border px-3 py-2 capitalize">
  {r.jenis_simpanan === "wajib" && r.periode_bulan
    ? `Wajib • ${dayjs(r.periode_bulan + "-01").format("MMM YYYY")}`
    : r.jenis_simpanan}
</td>

          <td className="border px-3 py-2 text-right">
            {Number(r.debit || 0).toLocaleString("id-ID")}
          </td>
          <td className="border px-3 py-2 text-right">
            {Number(r.kredit || 0).toLocaleString("id-ID")}
          </td>
          <td className="border px-3 py-2 text-right font-semibold">
            {Number(r.saldo || 0).toLocaleString("id-ID")}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* ================= SUMMARY BOTTOM ================= */}
<div className="mt-6 grid grid-cols-2 gap-4 text-sm">
  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border">
    <div className="text-xs text-slate-500">Total Simpanan</div>
    <div className="font-bold text-emerald-700 mt-1">
      {Number(totalSaldo || 0).toLocaleString("id-ID")}
    </div>
  </div>

  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border">
    <div className="text-xs text-slate-500">Hak SHU</div>
    <div className="font-semibold mt-1 text-slate-700">
      Menunggu RAT
    </div>
  </div>
</div>

    </div>
  );
}
