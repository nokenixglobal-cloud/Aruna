//======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\[id]\page.tsx
//======================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserRound,
  IdCard,
  GraduationCap,
  BriefcaseBusiness,
  Clock3,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";


/* ================= API ================= */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


/* ================= HELPER ROW ================= */

const Row = ({
  label,
  value,
}: {
  label: string;
  value?: any;
}) => (
  <div
    className="
      grid
      grid-cols-[150px_12px_1fr]
      gap-y-2
      text-sm
    "
  >
    <span
      className="
        text-[var(--text-soft)]
      "
    >
      {label}
    </span>

    <span
      className="
        text-[var(--text-soft)]
      "
    >
      :
    </span>

    <span
      className="
        font-medium
        text-[var(--fg)]
      "
    >
      {value ?? "-"}
    </span>
  </div>
);


/* ================= SECTION HEADER ================= */

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: any;
  title: string;
}) {
  return (
    <div
      className="
        mb-5
        flex
        items-center
        gap-3
      "
    >
      <div
        className="
          flex
          h-9
          w-9
          items-center
          justify-center
          rounded-xl
          bg-[var(--brand-primary-soft)]
          text-[var(--primary)]
        "
      >
        <Icon size={16} />
      </div>

      <h3
        className="
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        {title}
      </h3>
    </div>
  );
}


/* ================= PAGE ================= */

export default function ManPowerDetailPage() {

  const params = useParams();
  const id = params?.id as string;

  const router = useRouter();

  const [data, setData] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);


  /* ================= FETCH DETAIL ================= */

  useEffect(() => {

    if (!id) return;


    setLoading(true);


    fetch(
      `${API}/company-hrd/manpower/${id}`,
      {
        credentials: "include",
      },
    )
      .then((res) => res.json())
      .then((res) =>
        setData(
          res?.data ?? res,
        ),
      )
      .finally(() =>
        setLoading(false),
      );

  }, [id]);



  if (loading) {

    return (
      <div
        className="
          p-5
          text-sm
          text-[var(--text-soft)]
        "
      >
        Memuat detail...
      </div>
    );

  }



  if (!data) {

    return (
      <div
        className="
          p-5
          text-sm
          text-[var(--text-soft)]
        "
      >
        Data tidak ditemukan
      </div>
    );

  }



  return (

    <div
      className="
        w-full
        space-y-6
        px-4
        pb-24
        pt-8
        text-[var(--fg)]
      "
    >

      {/* ================= HEADER ================= */}

      <div
        className="
          flex
          items-center
          justify-between
          gap-4
        "
      >

        <div>

          <h1
            className="
              text-lg
              font-bold
              text-[var(--fg)]
            "
          >
            Detail Man Power
          </h1>

          <p
            className="
              mt-1
              text-xs
              text-[var(--text-soft)]
            "
          >
            Informasi lengkap kandidat karyawan.
          </p>

        </div>


        <ActionButton
          variant="secondary"
          icon={ArrowLeft}
          className="w-40 justify-center"
          onClick={() =>
            router.back()
          }
        >
          Kembali
        </ActionButton>

      </div>



      {/* ================= DATA UTAMA ================= */}

      <GlassCard
        className="
          p-5
        "
      >

        <SectionTitle
          icon={UserRound}
          title="Data Utama"
        />


        <div className="space-y-3">

          <Row
            label="Nama"
            value={data.nama}
          />

          <Row
            label="Email"
            value={data.email}
          />

          <Row
            label="No HP"
            value={data.no_hp}
          />

          <Row
            label="Alamat"
            value={data.alamat}
          />

          <Row
            label="Status"
            value={data.status}
          />

        </div>

      </GlassCard>



      {/* ================= IDENTITAS ================= */}

      <GlassCard
        className="p-5"
      >

        <SectionTitle
          icon={IdCard}
          title="Data Identitas"
        />


        <div className="space-y-3">

          <Row
            label="NIK"
            value={data.nik}
          />

          <Row
            label="NPWP"
            value={data.npwp}
          />

          <Row
            label="Tempat Lahir"
            value={data.tempat_lahir}
          />

          <Row
            label="Tanggal Lahir"
            value={
              data.tanggal_lahir
                ? new Date(
                    data.tanggal_lahir,
                  ).toLocaleDateString(
                    "id-ID",
                  )
                : "-"
            }
          />

        </div>

      </GlassCard>



      {/* ================= KOMPETENSI ================= */}

      <GlassCard
        className="p-5"
      >

        <SectionTitle
          icon={GraduationCap}
          title="Kompetensi"
        />


        <div className="space-y-3">

          <Row
            label="Pendidikan"
            value={data.pendidikan}
          />

          <Row
            label="Keahlian"
            value={data.keahlian}
          />

          <Row
            label="Pengalaman"
            value={
              `${data.pengalaman_tahun ?? 0} tahun`
            }
          />

          <Row
            label="Sertifikasi"
            value={data.sertifikasi}
          />

          <Row
            label="Nomor Sertifikat"
            value={data.nomor_sertifikat}
          />

        </div>

      </GlassCard>



      {/* ================= PENEMPATAN ================= */}

      <GlassCard
        className="p-5"
      >

        <SectionTitle
          icon={BriefcaseBusiness}
          title="Penempatan & Metadata"
        />


        <div className="space-y-3">

          <Row
            label="Jabatan"
            value={data.jabatan_name}
          />

          <Row
            label="Penempatan"
            value={data.penempatan_name}
          />

          <Row
            label="Tipe Penempatan"
            value={data.penempatan_type}
          />

          <Row
            label="Alasan Penempatan"
            value={data.alasan_penempatan}
          />


          <div
            className="
              my-4
              border-t
              border-[var(--border-soft)]
            "
          />


          <Row
            label="Dibuat"
            value={
              data.created_at
                ? new Date(
                    data.created_at,
                  ).toLocaleString(
                    "id-ID",
                  )
                : "-"
            }
          />


          <Row
            label="Terakhir Update"
            value={
              data.updated_at
                ? new Date(
                    data.updated_at,
                  ).toLocaleString(
                    "id-ID",
                  )
                : "-"
            }
          />

        </div>


      </GlassCard>



      {/* ================= FOOTER ================= */}

      <GlassCard
        className="
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-5
        "
      >

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          <div
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Clock3 size={16} />
          </div>


          <p
            className="
              text-sm
              text-[var(--text-soft)]
            "
          >
            Data manpower tersimpan dalam modul HR Payroll.
          </p>

        </div>

      </GlassCard>


    </div>

  );
}