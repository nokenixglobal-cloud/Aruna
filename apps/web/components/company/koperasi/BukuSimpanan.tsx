//======================================================
// apps/web/components/company/koperasi/BukuSimpanan.tsx
//======================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

/* =====================================================
   TYPES
===================================================== */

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

/* =====================================================
   COMPONENT
===================================================== */

export default function BukuSimpanan({
  anggotaId,
  title = "Buku Simpanan Anggota",
}: Props) {
  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const BASE_URL = API.replace("/api", "");

  /* ===================================================
     STATE
  =================================================== */

  const [anggota, setAnggota] =
    useState<Anggota | null>(null);

  const [company, setCompany] =
    useState<Company | null>(null);

  const [rows, setRows] =
    useState<SimpananRow[]>([]);

  const [loading, setLoading] =
    useState(true);

  /* ===================================================
     LOAD DATA
  =================================================== */

  useEffect(() => {
    if (!anggotaId) return;

    setLoading(true);

    Promise.all([
      fetch(
        `${API}/koperasi/anggota/${anggotaId}`,
        {
          credentials: "include",
        },
      ).then((r) => r.json()),

      fetch(
        `${API}/koperasi/simpanan/anggota/${anggotaId}/ledger`,
        {
          credentials: "include",
        },
      ).then((r) => r.json()),

      fetch(
        `${API}/auth/user/me`,
        {
          credentials: "include",
        },
      ).then((r) => r.json()),
    ])
      .then(([a, r, me]) => {
        setAnggota(a);

        setRows(
          Array.isArray(r)
            ? r
            : [],
        );

        setCompany(
          me?.user?.company ??
            me?.company ??
            null,
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [anggotaId, API]);

  /* ===================================================
     COMPANY LOGO
  =================================================== */

  const logoSrc = useMemo(() => {
    if (company?.company_logo) {
      return `${BASE_URL}/uploads/company-logo/${company.company_logo}`;
    }

    return "/company/logo-app.png";
  }, [
    company,
    BASE_URL,
  ]);

  /* ===================================================
     TOTAL SALDO
  =================================================== */

  const totalSaldo = useMemo(() => {
    if (!rows.length) {
      return 0;
    }

    return (
      rows[rows.length - 1]?.saldo ??
      0
    );
  }, [rows]);

  /* ===================================================
     LOADING
  =================================================== */

  if (loading) {
    return (
      <div
        className="
          py-10
          text-center
          text-[var(--text-soft)]
        "
      >
        Memuat buku simpanan…
      </div>
    );
  }

  /* ===================================================
     EMPTY MEMBER
  =================================================== */

  if (!anggota) {
    return (
      <div
        className="
          py-10
          text-center
          text-[var(--danger)]
        "
      >
        Data tidak tersedia
      </div>
    );
  }

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border)]
        bg-[var(--card)]
        p-6
        text-[var(--fg)]
        shadow
        transition-colors
        duration-300
      "
    >

      {/* ===============================================
          HEADER
      =============================================== */}

      <div
        className="
          mb-6
          flex
          items-start
          justify-between
          border-b
          border-[var(--border-soft)]
          pb-6
        "
      >

        {/* COMPANY */}

        <div
          className="
            flex
            items-center
            gap-4
          "
        >

          <img
            src={logoSrc}
            alt="Logo Company"
            className="
              h-14
              w-14
              object-contain
            "
          />

          <div>

            <div
              className="
                text-sm
                font-bold
                uppercase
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
                  text-[var(--text-soft)]
                "
              >
                {company.company_address}
              </div>
            )}

          </div>

        </div>


        {/* MEMBER */}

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
            {anggota.nama}
          </div>

          <div
            className="
              mt-1
              text-xs
              tracking-widest
              text-[var(--text-soft)]
            "
          >
            {anggota.nomor_anggota}
          </div>

          {anggota.tanggal_gabung && (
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
              ).format(
                "DD MMM YYYY",
              )}
            </div>
          )}

          {anggota.status && (
            <div
              className="
                mt-1
                text-xs
                italic
                text-[var(--text-soft)]
              "
            >
              Status:{" "}
              {anggota.status}
            </div>
          )}

        </div>

      </div>


      {/* ===============================================
          INFO
      =============================================== */}

      <div
        className="
          mb-6
          grid
          grid-cols-2
          gap-4
          text-sm
        "
      >

        {/* STATUS */}

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            transition-colors
            duration-300
          "
        >

          <div
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Status Anggota
          </div>

          <div
            className="
              mt-1
              font-semibold
              text-[var(--fg)]
            "
          >
            {anggota.status}
          </div>

        </div>


        {/* PRINT DATE */}

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            transition-colors
            duration-300
          "
        >

          <div
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Tanggal Cetak
          </div>

          <div
            className="
              mt-1
              font-semibold
              text-[var(--fg)]
            "
          >
            {dayjs().format(
              "DD MMM YYYY",
            )}
          </div>

        </div>

      </div>


      {/* ===============================================
          TABLE
      =============================================== */}

      <div
        className="
          max-h-[168px]
          overflow-y-auto
          rounded-lg
          border
          border-[var(--border-soft)]
        "
      >

        <table
          className="
            w-full
            text-sm
          "
        >

          <thead
            className="
              sticky
              top-0
              z-10
              bg-[var(--surface-soft)]
            "
          >

            <tr>

              <th
                className="
                  border
                  border-[var(--border-soft)]
                  px-3
                  py-2
                  text-left
                  text-[var(--fg)]
                "
              >
                Tanggal
              </th>

              <th
                className="
                  border
                  border-[var(--border-soft)]
                  px-3
                  py-2
                  text-left
                  text-[var(--fg)]
                "
              >
                Jenis Simpanan
              </th>

              <th
                className="
                  border
                  border-[var(--border-soft)]
                  px-3
                  py-2
                  text-right
                  text-[var(--fg)]
                "
              >
                Debit (Rp)
              </th>

              <th
                className="
                  border
                  border-[var(--border-soft)]
                  px-3
                  py-2
                  text-right
                  text-[var(--fg)]
                "
              >
                Kredit (Rp)
              </th>

              <th
                className="
                  border
                  border-[var(--border-soft)]
                  px-3
                  py-2
                  text-right
                  text-[var(--fg)]
                "
              >
                Saldo (Rp)
              </th>

            </tr>

          </thead>


          <tbody>

            {/* EMPTY */}

            {rows.length === 0 && (
              <tr>

                <td
                  colSpan={5}
                  className="
                    py-6
                    text-center
                    italic
                    text-[var(--text-soft)]
                  "
                >
                  Belum ada transaksi
                  simpanan
                </td>

              </tr>
            )}


            {/* ROWS */}

            {rows.map((r, i) => (

              <tr
                key={r.id}
                className="
                  transition-colors
                  hover:bg-[var(--brand-primary-soft)]
                "
              >

                <td
                  className="
                    border
                    border-[var(--border-soft)]
                    px-3
                    py-2
                    text-[var(--fg)]
                  "
                >
                  {dayjs(
                    r.tanggal,
                  ).format(
                    "DD/MM/YYYY",
                  )}
                </td>


                <td
                  className="
                    border
                    border-[var(--border-soft)]
                    px-3
                    py-2
                    capitalize
                    text-[var(--fg)]
                  "
                >
                  {r.jenis_simpanan ===
                    "wajib" &&
                  r.periode_bulan
                    ? `Wajib • ${dayjs(
                        r.periode_bulan +
                          "-01",
                      ).format(
                        "MMM YYYY",
                      )}`
                    : r.jenis_simpanan}
                </td>


                <td
                  className="
                    border
                    border-[var(--border-soft)]
                    px-3
                    py-2
                    text-right
                    text-[var(--fg)]
                  "
                >
                  {Number(
                    r.debit || 0,
                  ).toLocaleString(
                    "id-ID",
                  )}
                </td>


                <td
                  className="
                    border
                    border-[var(--border-soft)]
                    px-3
                    py-2
                    text-right
                    text-[var(--fg)]
                  "
                >
                  {Number(
                    r.kredit || 0,
                  ).toLocaleString(
                    "id-ID",
                  )}
                </td>


                <td
                  className="
                    border
                    border-[var(--border-soft)]
                    px-3
                    py-2
                    text-right
                    font-semibold
                    text-[var(--brand-primary)]
                  "
                >
                  {Number(
                    r.saldo || 0,
                  ).toLocaleString(
                    "id-ID",
                  )}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>


      {/* ===============================================
          SUMMARY
      =============================================== */}

      <div
        className="
          mt-6
          grid
          grid-cols-2
          gap-4
          text-sm
        "
      >

        {/* TOTAL */}

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            transition-colors
            duration-300
          "
        >

          <div
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Total Simpanan
          </div>

          <div
            className="
              mt-1
              font-bold
              text-[var(--brand-primary)]
            "
          >
            {Number(
              totalSaldo || 0,
            ).toLocaleString(
              "id-ID",
            )}
          </div>

        </div>


        {/* SHU */}

        <div
          className="
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            transition-colors
            duration-300
          "
        >

          <div
            className="
              text-xs
              text-[var(--text-soft)]
            "
          >
            Hak SHU
          </div>

          <div
            className="
              mt-1
              font-semibold
              text-[var(--fg)]
            "
          >
            Menunggu RAT
          </div>

        </div>

      </div>

    </div>
  );
}