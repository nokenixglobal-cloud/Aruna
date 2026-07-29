//========================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\anggota\[id]\kartu\page.tsx
//========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import dayjs from "dayjs";
import { QRCodeCanvas } from "qrcode.react";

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
  status: "AKTIF" | "NON_AKTIF";
  tanggal_gabung: string;
  qr_token?: string;
};

/* ================= COMPONENT ================= */

export default function KartuAnggotaSuperTitan2026() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : null;

  const [anggota, setAnggota] = useState<Anggota | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const BASE_URL = API.replace("/api", "");

  useEffect(() => {
    if (!id) {
      setError("ID anggota tidak valid");
      setLoading(false);
      return;
    }

    setLoading(true);

    Promise.all([
      fetch(`${API}/koperasi/anggota/${id}`, {
        credentials: "include",
      }).then((r) => r.ok ? r.json() : Promise.reject("Anggota error")),
      fetch(`${API}/auth/user/me`, {
        credentials: "include",
      }).then((r) => r.ok ? r.json() : Promise.reject("User error")),
    ])
      .then(([a, me]) => {
        if (!a?.id) throw new Error("Data anggota invalid");
        setAnggota(a);
        setCompany(me.user?.company ?? me.company ?? null);
      })
      .catch(() => {
        setError("Gagal memuat kartu anggota");
      })
      .finally(() => setLoading(false));
  }, [id, API]);

  const logoSrc = useMemo(() => {
    if (company?.company_logo) {
      return `${BASE_URL}/uploads/company-logo/${company.company_logo}`;
    }
    return "/company/logo-app.png";
  }, [company, BASE_URL]);

  const qrValue = useMemo(() => {
    if (!anggota) return "";
    return `${BASE_URL}/anggota/verify/${anggota.qr_token ?? anggota.id}`;
  }, [anggota, BASE_URL]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Memuat kartu anggota…
      </div>
    );
  }

  if (error || !anggota) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        {error ?? "Data tidak tersedia"}
      </div>
    );
  }

  const tahun = dayjs().year();


  const handlePrint = () => window.print();

  const handleShareWA = () => {
    const url = `${BASE_URL}/anggota/verify/${anggota.qr_token ?? anggota.id}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        `Kartu Anggota Digital:\n${url}`
      )}`,
      "_blank"
    );
  };

  

return (
  <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-14 print:bg-white">

    {/* ================= PRINT AREA ================= */}
    <div id="print-card-area" className="flex flex-col gap-10 print:gap-0">

      {/* ================= FRONT ================= */}
      <div className="card-front page-break relative w-[360px] h-[220px] rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.35)] print:shadow-none">

        <div className="absolute inset-0 bg-gradient-to-br from-black via-indigo-950 to-violet-900" />
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] bg-[length:12px_12px]" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 blur-3xl rounded-full" />

        <div className="relative z-10 h-full p-6 text-white flex flex-col justify-between">

          <div className="flex items-center justify-between">
            <img
              src={logoSrc}
              alt="Logo Perusahaan"
              className="w-10 h-10 bg-white rounded-lg p-1 object-contain"
            />
            <div className="text-[10px] tracking-[0.35em] uppercase opacity-70">
              Member Card
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs opacity-70">Nama Anggota</div>
              <div className="text-xl font-bold leading-tight truncate max-w-[190px]">
                {anggota.nama}
              </div>

              <div className="mt-4 text-xs opacity-60">Nomor Anggota</div>
              <div className="text-sm tracking-[0.32em] font-semibold">
                {anggota.nomor_anggota}
              </div>

              <div className="mt-4 text-[10px] opacity-60">
                Aktif sejak {dayjs(anggota.tanggal_gabung).format("DD MMM YYYY")}
              </div>
            </div>

            <div
              className={`p-3 rounded-xl shadow-inner bg-white ${
                anggota.status === "AKTIF"
                  ? "ring-2 ring-emerald-400"
                  : "ring-2 ring-red-400 opacity-80"
              }`}
              aria-label="QR Code Verifikasi"
            >
              <QRCodeCanvas
                value={qrValue}
                size={88}
                level="H"
                includeMargin
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-xs">
            <div className="opacity-75 truncate max-w-[220px]">
              {company?.company_type}. {company?.company_name}
            </div>
            <div
              className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest ${
                anggota.status === "AKTIF"
                  ? "bg-emerald-400 text-emerald-950"
                  : "bg-red-400 text-red-950"
              }`}
            >
              {anggota.status}
            </div>
          </div>
        </div>
      </div>

      {/* ================= BACK ================= */}
      <div className="card-back relative w-[360px] h-[220px] rounded-3xl overflow-hidden shadow-xl border print:shadow-none">

        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100" />
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_25%_25%,#4f46e5_1px,transparent_1px)] bg-[length:14px_14px]" />
        <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-indigo-700 via-indigo-500 to-violet-600" />

        <div className="relative z-10 h-full p-6 text-slate-700 flex flex-col justify-between">

          <div>
            <div className="text-[10px] tracking-[0.35em] uppercase text-indigo-700 font-semibold">
              Ketentuan & Legalitas
            </div>
            <div className="h-[2px] w-16 bg-indigo-600 mt-2 rounded-full" />
          </div>

          <div className="bg-white/90 border border-slate-200 rounded-xl p-3 shadow-inner text-[11px] leading-relaxed">
            <ul className="list-disc pl-4 space-y-1">
              <li>Kartu ini adalah identitas resmi anggota.</li>
              <li>Status <b>AKTIF</b> menandakan keanggotaan sah.</li>
              <li>Verifikasi dilakukan melalui QR Code.</li>
              <li>Kartu tidak dapat dipindahtangankan.</li>
            </ul>
          </div>

          <div className="flex justify-between items-end text-[9px] text-slate-500">
            <div>
              <div className="uppercase tracking-widest text-[8px] opacity-70">
                Authorized by
              </div>
              <div className="font-semibold text-[10px] text-slate-700 truncate max-w-[200px]">
                {company?.company_type}. {company?.company_name}
              </div>
              <div className="italic opacity-70">
                Digital Cooperative System
              </div>
            </div>

            <div className="text-right">
              <div>Printed {dayjs().format("DD MMM YYYY")}</div>
              <div className="tracking-widest opacity-60">
                SUPER TITAN • {tahun}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    {/* ================= ACTION BUTTON ================= */}
    <div className="fixed bottom-8 right-8 flex gap-3 print:hidden">
      <button
        onClick={handlePrint}
        className="bg-black text-white px-6 py-2 rounded-xl shadow-xl"
      >
        Cetak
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
