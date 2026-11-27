//===========================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\edit\[id]\page.tsx
//===========================================================================================

"use client";

import { useEffect, useState } from "react";
import { Users, ArrowLeft, Key } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import DatePicker from "@/components/ui/forms/DatePicker";


/* =====================================================
   TYPES
===================================================== */

type JabatanOption = {
  id: string;
  name: string;
};

type ManPower = {
  nama: string;
  nik: string;
  npwp: string;
  no_hp: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  email?: string;
  alamat: string;
  pendidikan: string;
  keahlian: string;
  pengalaman_tahun?: number;
  sertifikasi?: string;
  nomor_sertifikat?: string;
  jabatan_id: string;
  alasan_penempatan: string;
};


/* =====================================================
   API
===================================================== */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


async function getJabatan(): Promise<JabatanOption[]> {
  const res = await fetch(
    `${API}/company-hrd/jabatan`,
    {
      credentials: "include",
    },
  );

  if (!res.ok) {
    throw new Error(
      "Load jabatan gagal",
    );
  }

  const json = await res.json();

  return json?.data ?? json ?? [];
}


async function getManPower(
  id: string,
): Promise<ManPower> {

  const res = await fetch(
    `${API}/company-hrd/manpower/${id}`,
    {
      credentials: "include",
    },
  );

  if (!res.ok) {
    throw new Error(
      "Load manpower gagal",
    );
  }

  const json = await res.json();

  return json?.data ?? json;
}


/* =====================================================
   PAGE
===================================================== */

export default function EditManPowerPage() {

  const router = useRouter();
  const params = useParams();

  const id =
    params.id as string;


  const [jabatan, setJabatan] =
    useState<JabatanOption[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [emailError, setEmailError] =
    useState<string>();

  const [dokumen, setDokumen] =
    useState<File[]>([]);


  const [form, setForm] =
    useState<ManPower>({
      nama: "",
      nik: "",
      npwp: "",
      no_hp: "",
      tempat_lahir: "",
      tanggal_lahir: "",
      email: "",
      alamat: "",
      pendidikan: "",
      keahlian: "",
      pengalaman_tahun: undefined,
      sertifikasi: "",
      nomor_sertifikat: "",
      jabatan_id: "",
      alasan_penempatan: "",
    });


  /* =====================================================
     LOAD DATA
  ===================================================== */

  useEffect(() => {

    if (!id) return;

    Promise.all([
      getJabatan(),
      getManPower(id),
    ])
      .then(
        ([
          jabatanData,
          manpower,
        ]) => {

          setJabatan(
            jabatanData,
          );

          setForm({
            ...manpower,
            pengalaman_tahun:
              manpower.pengalaman_tahun
                ? Number(
                    manpower.pengalaman_tahun,
                  )
                : undefined,
          });

        },
      );

  }, [id]);


  const update = (
    key: keyof ManPower,
    value: any,
  ) => {

    setForm(
      (prev) => ({
        ...prev,
        [key]: value,
      }),
    );

  };


  /* =====================================================
     FORMAT NPWP
  ===================================================== */

  const formatNPWP = (
    value: string,
  ) => {

    const digits =
      value
        .replace(/\D/g, "")
        .slice(0, 15);


    return [
      digits.slice(0, 2),
      digits.slice(2, 5),
      digits.slice(5, 8),
      digits.slice(8, 9),
      digits.slice(9, 12),
      digits.slice(12, 15),
    ]
      .filter(Boolean)
      .map((item, index) =>
        index === 4
          ? `-${item}`
          : index === 5
          ? `.${item}`
          : index > 0
          ? `.${item}`
          : item,
      )
      .join("");

  };


  /* =====================================================
     SAVE
  ===================================================== */

  const handleSubmit = async () => {

    if (
      !form.nama ||
      !form.jabatan_id
    ) return;


    try {

      setLoading(true);
      setEmailError(undefined);


      const payload = {
        ...form,
      };


      if (payload.npwp) {
        payload.npwp =
          payload.npwp.replace(
            /\D/g,
            "",
          );
      }


      if (!payload.email?.trim()) {
        delete payload.email;
      }


      if (
        payload.pengalaman_tahun !==
        undefined
      ) {
        payload.pengalaman_tahun =
          Number(
            payload.pengalaman_tahun,
          );
      }


      const res =
        await fetch(
          `${API}/company-hrd/manpower/${id}`,
          {
            method: "PUT",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
            },
            body:
              JSON.stringify(
                payload,
              ),
          },
        );


      const json =
        await res.json();


      if (!res.ok) {

        if (
          json?.message
            ?.toString()
            .includes("email")
        ) {
          setEmailError(
            json.message,
          );
          return;
        }


        alert(
          json?.message ||
          "Gagal memperbarui data",
        );

        return;
      }


      for (const file of dokumen) {

        const fd =
          new FormData();

        fd.append(
          "file",
          file,
        );


        await fetch(
          `${API}/company/manpower/documents/${id}`,
          {
            method: "POST",
            credentials: "include",
            body: fd,
          },
        );

      }


      alert(
        "Data karyawan berhasil diperbarui",
      );


      router.push(
        "/dashboard/hr-payroll/manpower",
      );


    } catch {

      alert(
        "Terjadi kesalahan saat menyimpan data",
      );

    } finally {

      setLoading(false);

    }

  };


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div
      className="
        space-y-5
        px-4
        pb-24
        text-[var(--fg)]
      "
    >

      <PageHeader
        title="Edit Karyawan"
        subtitle="Perbarui data karyawan dan penempatan jabatan"
        icon={<Key size={18} />}
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />


      {/* DATA KARYAWAN */}

      <GlassCard
        className="
          space-y-5
          p-5
        "
      >

        <h3
          className="
            flex
            items-center
            gap-2
            text-base
            font-bold
          "
        >
          <Users
            size={18}
            className="text-[var(--primary)]"
          />

          Data Karyawan
        </h3>


        <div
          className="
            grid
            gap-4
            md:grid-cols-3
          "
        >

          <TextInput
            label="Nama Karyawan"
            required
            value={form.nama}
            onChange={(v) =>
              update(
                "nama",
                v,
              )
            }
          />

          <TextInput
            label="Tempat Lahir"
            value={form.tempat_lahir}
            onChange={(v) =>
              update(
                "tempat_lahir",
                v,
              )
            }
          />

          <DatePicker
            label="Tanggal Lahir"
            value={form.tanggal_lahir}
            onChange={(v) =>
              update(
                "tanggal_lahir",
                v,
              )
            }
            maxDate={new Date()}
          />

          <TextInput
            label="No. HP"
            value={form.no_hp}
            onChange={(v) =>
              update(
                "no_hp",
                v,
              )
            }
          />

          <TextInput
            label="NIK"
            value={form.nik}
            onChange={(v) =>
              update(
                "nik",
                v,
              )
            }
          />

          <TextInput
            label="NPWP"
            placeholder="__.___.___._-___.___"
            value={form.npwp}
            onChange={(v) =>
              update(
                "npwp",
                formatNPWP(v),
              )
            }
          />

          <TextInput
            label="Pendidikan"
            value={form.pendidikan}
            onChange={(v) =>
              update(
                "pendidikan",
                v,
              )
            }
          />

          <TextInput
            label="Keahlian"
            value={form.keahlian}
            onChange={(v) =>
              update(
                "keahlian",
                v,
              )
            }
          />

          <TextInput
            label="Pengalaman Tahun"
            value={
              form.pengalaman_tahun
                ?.toString() || ""
            }
            onChange={(v) =>
              update(
                "pengalaman_tahun",
                v,
              )
            }
          />

          <TextInput
            label="Email"
            type="email"
            value={
              form.email || ""
            }
            error={emailError}
            helperText={emailError}
            onChange={(v) => {
              update(
                "email",
                v,
              );
              setEmailError(undefined);
            }}
          />


          <div className="md:col-span-2">

            <TextInput
              label="Alamat"
              value={form.alamat}
              onChange={(v) =>
                update(
                  "alamat",
                  v,
                )
              }
            />

          </div>

        </div>

      </GlassCard>



      {/* PENEMPATAN */}

      <GlassCard
        className="
          space-y-5
          p-5
        "
      >

        <h3
          className="
            text-base
            font-bold
          "
        >
          Penempatan Jabatan
        </h3>


        <div
          className="
            grid
            gap-4
            md:grid-cols-3
          "
        >

          <SearchableSelect
            label="Jabatan"
            value={
              form.jabatan_id
            }
            onChange={(v) =>
              update(
                "jabatan_id",
                v,
              )
            }
            options={[
              {
                value: "",
                label:
                  "Pilih Jabatan",
              },
              ...jabatan.map(
                (item) => ({
                  value:
                    item.id,
                  label:
                    item.name,
                }),
              ),
            ]}
          />


          <div className="md:col-span-2">

            <TextInput
              label="Alasan Penempatan"
              value={
                form.alasan_penempatan
              }
              onChange={(v) =>
                update(
                  "alasan_penempatan",
                  v,
                )
              }
            />

          </div>

        </div>


        <UploadDocumentField
          value={dokumen}
          onChange={setDokumen}
        />


        <div
          className="
            flex
            justify-end
            gap-3
            border-t
            border-[var(--border-soft)]
            pt-4
          "
        >

          <ActionButton
            variant="secondary"
            className="w-40 justify-center"
            onClick={() =>
              router.push(
                "/dashboard/hr-payroll/manpower",
              )
            }
          >
            Batal
          </ActionButton>


          <ActionButton
            variant="primary"
            className="w-40 justify-center"
            disabled={
              !form.nama ||
              !form.jabatan_id ||
              loading
            }
            onClick={handleSubmit}
          >
            {
              loading
                ? "Menyimpan..."
                : "Simpan Perubahan"
            }
          </ActionButton>

        </div>

      </GlassCard>


    </div>

  );

}