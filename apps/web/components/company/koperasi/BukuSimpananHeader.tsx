//=====================================================================
// D:\aruna\apps\web\components\company\koperasi\BukuSimpananHeader.tsx
//=====================================================================

"use client";

import dayjs from "dayjs";

type Company = {
  company_name?: string;
  company_logo?: string | null;
  company_type?: string;
  company_address?: string;
};

type Anggota = {
  nama: string;
  nomor_anggota: string;
  status?: string;
  tanggal_gabung?: string;
};

type Props = {
  company?: Company | null;
  anggota?: Anggota | null;
  title?: string;
  baseUrl?: string;
};

export default function BukuSimpananHeader({
  company,
  anggota,
  title = "Buku Simpanan Anggota",
  baseUrl = "",
}: Props) {
  const logoSrc = company?.company_logo
    ? `${baseUrl}/uploads/company-logo/${company.company_logo}`
    : "/company/logo-app.png";

  return (
    <div className="flex items-start justify-between border-b pb-6 mb-6">
      
      {/* LEFT */}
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

      {/* RIGHT */}
      <div className="text-right text-sm">
        <div className="font-semibold">
          {anggota?.nama || "-"}
        </div>

        <div className="tracking-widest text-xs mt-1">
          {anggota?.nomor_anggota || "-"}
        </div>

        {anggota?.tanggal_gabung && (
          <div className="text-xs mt-1 text-slate-500">
            Aktif sejak{" "}
            {dayjs(anggota.tanggal_gabung).format("DD MMM YYYY")}
          </div>
        )}

        {anggota?.status && (
          <div className="text-xs mt-1 italic text-slate-500">
            Status: {anggota.status}
          </div>
        )}
      </div>
    </div>
  );
}