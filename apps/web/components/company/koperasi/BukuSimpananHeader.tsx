//============================================================
// apps/web/components/company/koperasi/BukuSimpananHeader.tsx
//============================================================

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
    <div
      className="
        mb-6
        flex
        items-start
        justify-between
        border-b
        border-[var(--border-soft)]
        pb-6
        text-[var(--fg)]
        transition-colors
        duration-300
      "
    >

      {/* ==================================================
          LEFT — COMPANY
      ================================================== */}

      <div
        className="
          flex
          items-center
          gap-4
        "
      >

        {/* LOGO */}

        <div
          className="
            flex
            h-14
            w-14
            shrink-0
            items-center
            justify-center
            overflow-hidden
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
          "
        >
          <img
            src={logoSrc}
            alt="Logo Company"
            className="
              h-full
              w-full
              object-contain
            "
          />
        </div>


        {/* COMPANY INFO */}

        <div>

          <div
            className="
              text-sm
              font-bold
              uppercase
              tracking-wide
              text-[var(--fg)]
            "
          >
            {company?.company_type}{" "}
            {company?.company_name}
          </div>


          <div
            className="
              mt-1
              text-xs
              font-semibold
              uppercase
              tracking-[0.35em]
              text-[var(--brand-primary)]
            "
          >
            {title}
          </div>


          {company?.company_address && (
            <div
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {company.company_address}
            </div>
          )}

        </div>

      </div>


      {/* ==================================================
          RIGHT — MEMBER
      ================================================== */}

      <div
        className="
          text-right
          text-sm
        "
      >

        <div
          className="
            font-semibold
            text-[var(--fg)]
          "
        >
          {anggota?.nama || "-"}
        </div>


        <div
          className="
            mt-1
            text-xs
            font-medium
            tracking-[0.18em]
            text-[var(--brand-primary)]
          "
        >
          {anggota?.nomor_anggota || "-"}
        </div>


        {anggota?.tanggal_gabung && (
          <div
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >
            Aktif sejak{" "}
            {dayjs(
              anggota.tanggal_gabung,
            ).format("DD MMM YYYY")}
          </div>
        )}


        {anggota?.status && (
          <div
            className="
              mt-1
              text-xs
              italic
              text-[var(--text-soft)]
            "
          >
            Status: {anggota.status}
          </div>
        )}

      </div>

    </div>
  );
}