//=================================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\anggota\[id]\kartu-simpanan\page.tsx
//=================================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import dayjs from "dayjs";

/* ================= TYPES ================= */

type Company = {
  company_name?: string;
  company_logo?: string | null;
  company_type?: string;
};

type Anggota = {
  id: string;
  nama: string;
  nomor_anggota: string;
  status: string;
  tanggal_gabung: string;
};

type SimpananRow = {
  id: string;
  tanggal: string;
  jenis_simpanan: string;
  debit: number;
  kredit: number;
  saldo: number;
};

/* ================= COMPONENT ================= */

export default function CetakBukuSimpananSuperTitan2026() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : null;

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  const [anggota, setAnggota] = useState<Anggota | null>(null);
  const [riwayat, setRiwayat] = useState<SimpananRow[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    Promise.all([
      fetch(`${API}/koperasi/anggota/${id}`, {
        credentials: "include",
      }).then((r) => r.json()),

      fetch(`${API}/koperasi/simpanan/anggota/${id}`, {
        credentials: "include",
      }).then((r) => r.json()),

      fetch(`${API}/auth/user/me`, {
        credentials: "include",
      }).then((r) => r.json()),
    ])
      .then(([a, r, me]) => {
        setAnggota(a);
        setRiwayat(r || []);
        setCompany(me.user?.company ?? me.company ?? null);
      })
      .finally(() => setLoading(false));
  }, [id, API]);

  const logoSrc = useMemo(() => {
    if (company?.company_logo) {
      return `${BASE_URL}/uploads/company-logo/${company.company_logo}`;
    }
    return "/company/logo-app.png";
  }, [company, BASE_URL]);

  const totalSaldo = useMemo(() => {
    if (!riwayat.length) return 0;
    return riwayat[riwayat.length - 1]?.saldo ?? 0;
  }, [riwayat]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat buku simpanan…
      </div>
    );
  }

  if (!anggota) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        Data tidak tersedia
      </div>
    );
  }

const handleShareWA = () => {
  const url = `${window.location.origin}/dashboard/anggota-shu/anggota/${id}/kartu-simpanan`;
  window.open(
    `https://wa.me/?text=${encodeURIComponent(
      `Buku Simpanan Anggota\n${url}`
    )}`,
    "_blank"
  );
};

  return (
    <div className="bg-slate-100 print:bg-white py-10 print:py-0">
      {/* ================= PRINT AREA ================= */}
      <div
        id="print-area"
        className="
          mx-auto
          bg-white
          shadow-2xl print:shadow-none
          rounded-2xl print:rounded-none
          p-8
          w-[148mm]
          min-h-[210mm]
        "
      >
<div className="max-w-[148mm] mx-auto mb-4 flex justify-end print:hidden">
  <button
    onClick={() =>
      router.push(`/dashboard/anggota-shu/anggota/${id}`)
    }
    className="text-sm text-slate-600 hover:text-black"
  >
    ✕
  </button>
</div>        
        {/* ================= HEADER ================= */}
        <div className="flex items-start justify-between border-b pb-6 mb-8">

          <div className="flex items-center gap-4">
            <img
              src={logoSrc}
              alt="Logo Koperasi"
              className="w-14 h-14 object-contain"
            />

            <div>
              <div className="text-sm font-bold uppercase">
                {company?.company_type}. {company?.company_name}
              </div>
              <div className="text-xs tracking-[0.35em] uppercase text-indigo-700 font-semibold mt-1">
                Buku Simpanan Anggota
              </div>
              <div className="text-sm text-slate-500 mt-1">
                Program Super Titan Premium • Tahun Buku {dayjs().year()}
              </div>
            </div>
          </div>

          <div className="text-right text-sm">
            <div className="font-semibold">{anggota.nama}</div>
            <div className="tracking-widest text-xs mt-1">
              {anggota.nomor_anggota}
            </div>
            <div className="text-xs mt-1 text-slate-500">
              Aktif sejak {dayjs(anggota.tanggal_gabung).format("DD MMM YYYY")}
            </div>
          </div>

        </div>

        {/* ================= INFO ================= */}
        <div className="grid grid-cols-3 gap-6 mb-8 text-sm">
          <div className="p-4 rounded-xl bg-slate-50 border">
            <div className="text-xs text-slate-500">Status Anggota</div>
            <div className="font-semibold mt-1">{anggota.status}</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border">
            <div className="text-xs text-slate-500">Total Saldo Akhir</div>
            <div className="font-bold text-emerald-700 mt-1">
              Rp {totalSaldo.toLocaleString("id-ID")}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border">
            <div className="text-xs text-slate-500">Tanggal Cetak</div>
            <div className="font-semibold mt-1">
              {dayjs().format("DD MMM YYYY")}
            </div>
          </div>
        </div>

        {/* ================= TABLE ================= */}
        <table className="w-full border border-slate-200 text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="border px-3 py-2 text-left">Tanggal</th>
              <th className="border px-3 py-2 text-left">Jenis Simpanan</th>
              <th className="border px-3 py-2 text-right">Debit</th>
              <th className="border px-3 py-2 text-right">Kredit</th>
              <th className="border px-3 py-2 text-right">Saldo</th>
            </tr>
          </thead>

          <tbody>
            {riwayat.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-6 text-slate-500 italic">
                  Belum ada transaksi simpanan
                </td>
              </tr>
            )}

            {riwayat.map((r, i) => (
              <tr key={r.id} className={i % 2 ? "bg-slate-50" : ""}>
                <td className="border px-3 py-2">
                  {dayjs(r.tanggal).format("DD/MM/YYYY")}
                </td>
                <td className="border px-3 py-2 capitalize">
                  {r.jenis_simpanan}
                </td>
                <td className="border px-3 py-2 text-right">
                  Rp {Number(r.debit || 0).toLocaleString("id-ID")}
                </td>
                <td className="border px-3 py-2 text-right">
                  Rp {Number(r.kredit || 0).toLocaleString("id-ID")}
                </td>
                <td className="border px-3 py-2 text-right font-semibold">
                  Rp {Number(r.saldo || 0).toLocaleString("id-ID")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ================= FOOTER ================= */}
        <div className="mt-10 flex justify-between items-end text-xs text-slate-500">
          <div>
            <div className="uppercase tracking-widest text-[10px]">
              Catatan Sistem
            </div>
            <div className="mt-1">
              Buku simpanan ini merupakan dokumen resmi koperasi dan dihasilkan
              secara otomatis oleh sistem.
            </div>
          </div>

          <div className="text-right">
            <div className="font-semibold">
              {company?.company_type}. {company?.company_name}
            </div>
            <div className="italic">
              Secure • Verified • Official
            </div>
          </div>
        </div>

      </div>

      {/* ================= PRINT BUTTON ================= */}
<div className="fixed bottom-8 right-8 flex gap-3 print:hidden">
  <button
    onClick={() => window.print()}
    className="bg-black text-white px-6 py-2 rounded-xl shadow-xl"
  >
    Cetak Buku
  </button>

  <button
    onClick={handleShareWA}
    className="bg-green-600 text-white px-6 py-2 rounded-xl shadow-xl"
  >
    WhatsApp
  </button>
</div>


    </div>
  );
}
