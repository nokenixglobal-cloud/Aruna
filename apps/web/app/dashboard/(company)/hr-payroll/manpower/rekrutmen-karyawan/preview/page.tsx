//=========================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\preview\page.tsx
//=========================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  UserRound,
  Mail,
  Phone,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  Clock3,
  ArrowLeft,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";


/* ================= API ================= */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


/* ================= COMPONENT ================= */

export default function ManPowerDetailPage() {

  const params = useParams();

  const id =
    params?.id as string;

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
      `${API}/company/manpower/${id}`,
      {
        credentials: "include",
      },
    )
      .then((res) =>
        res.json(),
      )
      .then((res) =>
        setData(
          res?.data ?? res,
        ),
      )
      .finally(() =>
        setLoading(false),
      );

  }, [id]);



  /* ================= LOADING ================= */

  if (loading) {

    return (

      <div
        className="
          flex
          min-h-[300px]
          items-center
          justify-center
          px-4
          text-sm
          text-[var(--text-soft)]
        "
      >
        Memuat detail...
      </div>

    );

  }



  /* ================= EMPTY ================= */

  if (!data) {

    return (

      <div
        className="
          flex
          min-h-[300px]
          items-center
          justify-center
          px-4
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
        px-3
        pb-24
        text-[var(--fg)]
      "
    >


      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          flex-col
          gap-4
          rounded-3xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-5
          shadow-sm
          sm:flex-row
          sm:items-center
          sm:justify-between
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
              h-11
              w-11
              items-center
              justify-center
              rounded-2xl
              text-white
              shadow-lg
            "
            style={{
              background:
                `
                linear-gradient(
                  135deg,
                  var(--primary),
                  var(--secondary)
                )
                `,
            }}
          >

            <UserRound size={20} />

          </div>


          <div>

            <h1
              className="
                text-lg
                font-semibold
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

        </div>


        <ActionButton
          variant="outline"
          onClick={() =>
            router.back()
          }
        >

          <ArrowLeft size={15} />

          Kembali

        </ActionButton>


      </div>




      {/* =================================================
          MAIN PROFILE
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-6
          lg:grid-cols-2
        "
      >


        {/* DATA UTAMA */}

        <GlassCard
          className="
            space-y-5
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

              <UserRound size={16} />

            </div>


            <div>

              <h3
                className="
                  text-sm
                  font-semibold
                "
              >
                Data Utama
              </h3>

              <p
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Informasi identitas kandidat.
              </p>

            </div>

          </div>



          <div
            className="
              space-y-3
            "
          >

            <InfoRow
              icon={<UserRound size={15} />}
              label="Nama"
              value={data.nama}
            />

            <InfoRow
              icon={<Mail size={15} />}
              label="Email"
              value={data.email}
            />

            <InfoRow
              icon={<Phone size={15} />}
              label="No HP"
              value={data.no_hp}
            />

            <InfoRow
              icon={<BriefcaseBusiness size={15} />}
              label="Jabatan"
              value={data.jabatan_name}
            />

            <InfoRow
              icon={<Award size={15} />}
              label="Status"
              value={data.status}
              highlight
            />

          </div>

        </GlassCard>




        {/* KOMPETENSI */}

        <GlassCard
          className="
            space-y-5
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

              <GraduationCap size={16} />

            </div>


            <div>

              <h3
                className="
                  text-sm
                  font-semibold
                "
              >
                Kompetensi
              </h3>


              <p
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Keahlian dan pengalaman kandidat.
              </p>

            </div>

          </div>




          <div
            className="
              space-y-3
            "
          >

            <InfoRow
              icon={
                <GraduationCap size={15} />
              }
              label="Pendidikan"
              value={data.pendidikan}
            />


            <InfoRow
              icon={<Award size={15} />}
              label="Keahlian"
              value={data.keahlian}
            />


            <InfoRow
              icon={<Clock3 size={15} />}
              label="Pengalaman"
              value={
                `${data.pengalaman_tahun ?? 0} tahun`
              }
            />

          </div>


        </GlassCard>


      </div>


    </div>

  );

}



/* =====================================================
   INFO ROW
===================================================== */

function InfoRow({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
  highlight?: boolean;
}) {

  return (

    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        py-3
      "
    >

      <div
        className="
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-xl
          bg-[var(--card)]
          text-[var(--primary)]
        "
      >

        {icon}

      </div>


      <div
        className="
          min-w-0
          flex-1
        "
      >

        <p
          className="
            text-[10px]
            uppercase
            tracking-wider
            text-[var(--text-soft)]
          "
        >
          {label}
        </p>


        <p
          className={`
            mt-0.5
            truncate
            text-sm
            font-semibold
            ${
              highlight
                ? "text-[var(--primary)]"
                : "text-[var(--fg)]"
            }
          `}
        >
          {value || "-"}
        </p>

      </div>


    </div>

  );

}