//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\rekrutmen-karyawan\tambah\page.tsx
//=======================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ArrowLeft,
  Key,
} from "lucide-react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import DatePicker from "@/components/ui/forms/DatePicker";


/* ================= TYPES ================= */

type JabatanOption = {
  id: string;
  name: string;
};

type UnitOption = {
  id: string;
  name: string;
};

type FormType = {
  nama: string;
  nik: string;
  npwp: string;
  no_hp: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  email: string;
  alamat: string;
  pendidikan: string;
  keahlian: string;
  pengalaman_tahun: string;
  sertifikasi: string;
  nomor_sertifikat: string;
  unit_id: string;
  jabatan_id: string;
  alasan_penempatan: string;
};


/* ================= API ================= */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";


/* ================= PAGE ================= */

export default function TambahManPowerPage() {

  const router = useRouter();


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    units,
    setUnits,
  ] = useState<UnitOption[]>([]);


  const [
    filteredJabatan,
    setFilteredJabatan,
  ] = useState<JabatanOption[]>([]);


  const [
    emailError,
    setEmailError,
  ] = useState<string | undefined>();


  const [
    dokumen,
    setDokumen,
  ] = useState<File[]>([]);



  const [
    form,
    setForm,
  ] = useState<FormType>({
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
    pengalaman_tahun: "",
    sertifikasi: "",
    nomor_sertifikat: "",
    unit_id: "",
    jabatan_id: "",
    alasan_penempatan: "",
  });



  /* ================= UPDATE ================= */

  const update = (
    key: keyof FormType,
    value: string,
  ) => {

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  };



  /* ================= LOAD STRUKTUR ================= */

  useEffect(() => {
    getStruktur();
  }, []);

  const getStruktur = async () => {
    const res = await fetch(
      `${API}/company-hrd/struktur-posisi`,
      {
        credentials: "include",
      },
    );

    if (!res.ok) return;
    const data = await res.json();

    if (!data?.length) return;

    const companyName =
      data[0].company_name;

    const uniqueUnits =
      Array.from(
        new Map<string, UnitOption>(
          data.map((s: any) => [
            s.unit_usaha ?? "COMPANY",
            {
              id:
                s.unit_usaha ??
                "COMPANY",

              name:
                s.unit_usaha ??
                companyName,
            },
          ]),
        ).values(),
      );
    setUnits(uniqueUnits);
  };

 /* ================= UNIT CHANGE ================= */
  const handleUnitChange = async (
    val: string,
  ) => {
    update(
      "unit_id",
      val,
    );

    update(
      "jabatan_id",
      "",
    );

    setFilteredJabatan([]);
    const res = await fetch(
      `${API}/company-hrd/struktur-posisi`,
      {
        credentials: "include",
      },
    );

    if (!res.ok) return;
    const data =
      await res.json();

    const selectedUnit =
      units.find(
        (u) => u.id === val,
      );

    const jabatanFiltered =
      data
        .filter((s: any) =>
          val === "COMPANY"
            ? s.unit_usaha === null
            : s.unit_usaha ===
              selectedUnit?.name,
        )
        .map((s: any) => ({
          id:
            s.jabatan.id,
          name:
            s.jabatan.name,
        }));
    setFilteredJabatan(
      jabatanFiltered,
    );

  };

  /* ================= FORMAT NPWP ================= */

  const formatNPWP = (
    value: string,
  ) => {

    const digits =
      value
        .replace(/\D/g, "")
        .slice(0, 15);


    const parts = [
      digits.slice(0, 2),
      digits.slice(2, 5),
      digits.slice(5, 8),
      digits.slice(8, 9),
      digits.slice(9, 12),
      digits.slice(12, 15),
    ];


    let result =
      parts[0];

    if (parts[1])
      result += "." + parts[1];

    if (parts[2])
      result += "." + parts[2];

    if (parts[3])
      result += "." + parts[3];

    if (parts[4])
      result += "-" + parts[4];

    if (parts[5])
      result += "." + parts[5];

    return result;

  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {

    if (
      !form.nama ||
      !form.jabatan_id
    ) {
      return;
    }

    try {
      setLoading(true);
      setEmailError(undefined);
      const payload: any = {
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
        payload.pengalaman_tahun !== ""
      ) {
        payload.pengalaman_tahun =
          Number(
            payload.pengalaman_tahun,
          );

      } else {
        delete payload.pengalaman_tahun;
      }
      const res =
        await fetch(
          `${API}/company-hrd/manpower`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
            },
            body:
              JSON.stringify(payload),
          },
        );

      const json = await res.json();
      if (!res.ok) {
        if (
          json?.message
            ?.toString()
            ?.includes("email")
        ) {

          setEmailError(json.message);
          return;
        }

        alert(
          json?.message ||
          "Gagal menyimpan data karyawan",
        );
        return;
      }

      const manpowerId =
        json?.data?.id ||
        json?.data?.manpower_id ||
        json?.id;

      if (!manpowerId) {
        alert("Gagal mendapatkan manpower_id");
        return;
      }

      for (
        const file of dokumen
      ) {

        const fd = new FormData();
        fd.append(
          "file",
          file,
        );
        await fetch(
          `${API}/company/manpower/documents/${manpowerId}`,
          {
            method: "POST",
            credentials: "include",
            body: fd,
          },
        );
      }

      alert("Pengajuan Data karyawan & dokumen terkirim");
      router.push(
        "/dashboard/hr-payroll/manpower",
      );
    } catch {
      alert("Terjadi kesalahan saat menyimpan data");

    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div
      className="
        w-full
        space-y-6
        px-4
        pb-24
        text-[var(--fg)]
      "
    >


      <PageHeader
        title="Tambah Karyawan"
        subtitle="Input data karyawan dan penempatan jabatan"
        icon={
          <Key size={18} />
        }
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
          space-y-6
          border-[var(--border-soft)]
        "
      >
        <h3
          className="
            flex
            items-center
            gap-2
            text-lg
            font-bold
            text-[var(--fg)]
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
            grid-cols-1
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
                String(v),
              )
            }
          />

          <TextInput
            label="Tempat Lahir"
            value={form.tempat_lahir}
            onChange={(v) =>
              update(
                "tempat_lahir",
                String(v),
              )
            }
          />
          <DatePicker
            label="Tanggal Lahir"
            value={form.tanggal_lahir}
            onChange={(v) =>
              update(
                "tanggal_lahir",
                String(v),
              )
            }
            maxDate={
              new Date()
            }
          />
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-4
            md:grid-cols-3
          "
        >
          <TextInput
            label="No. HP"
            value={form.no_hp}
            onChange={(v) =>
              update(
                "no_hp",
                String(v),
              )
            }
          />

          <TextInput
            label="NIK"
            value={form.nik}
            onChange={(v) =>
              update(
                "nik",
                String(v),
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
                formatNPWP(
                  String(v),
                ),
              )
            }
          />
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-4
            md:grid-cols-3
          "
        >

          <TextInput
            label="Pendidikan"
            value={form.pendidikan}
            onChange={(v) =>
              update(
                "pendidikan",
                String(v),
              )
            }
          />
          <TextInput
            label="Keahlian"
            value={form.keahlian}
            onChange={(v) =>
              update(
                "keahlian",
                String(v),
              )
            }
          />

          <TextInput
            label="Pengalaman (Tahun)"
            value={form.pengalaman_tahun}
            onChange={(v) =>
              update(
                "pengalaman_tahun",
                String(v),
              )
            }
          />
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-4
            md:grid-cols-3
          "
        >
          <TextInput
            label="Email"
            type="email"
            value={form.email}
            error={emailError}
            helperText={emailError}
            onChange={(v) => {

              update(
                "email",
                String(v),
              );

              setEmailError(undefined);

            }}
          />

          <div
            className="
              md:col-span-2
            "
          >
            <TextInput
              label="Alamat"
              value={form.alamat}
              onChange={(v) =>
                update(
                  "alamat",
                  String(v),
                )
              }
            />

          </div>
        </div>
      </GlassCard>

      {/* PENEMPATAN */}
      <GlassCard
        className="
          space-y-6
          border-[var(--border-soft)]
        "
      >
        <h3
          className="
            text-lg
            font-bold
            text-[var(--fg)]
          "
        >
          Penempatan Jabatan
        </h3>

        <div
          className="
            grid
            grid-cols-1
            gap-4
            md:grid-cols-3
          "
        >
          <SearchableSelect
            label="Penempatan"
            value={form.unit_id}
            onChange={(v) =>
              handleUnitChange(
                String(v),
              )
            }
            options={[
              {
                value: "",
                label:
                  "Pilih Penempatan",
              },
              ...units.map((u) => ({
                value:
                  u.id,
                label:
                  u.name,
              })),
            ]}
          />

          <SearchableSelect
            label="Jabatan"
            value={form.jabatan_id}
            onChange={(v) =>
              update(
                "jabatan_id",
                String(v),
              )
            }
            options={[
              {
                value: "",
                label:
                  "Pilih Jabatan",
              },

              ...filteredJabatan.map(
                (j) => ({
                  value:
                    j.id,
                  label:
                    j.name,
                }),
              ),
            ]}
            disabled={
              !form.unit_id
            }
          />

          <TextInput
            label="Alasan Penempatan"
            value={
              form.alasan_penempatan
            }
            onChange={(v) =>
              update(
                "alasan_penempatan",
                String(v),
              )
            }
          />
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
            className="
              w-40
              justify-center
            "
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
            className="
              w-40
              justify-center
            "
            disabled={
              !form.nama ||
              !form.jabatan_id ||
              loading
            }
            onClick={handleSubmit}
          >

            {loading
              ? "Kirim Pengajuan..."
              : "Ajukan Manpower"}

          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}