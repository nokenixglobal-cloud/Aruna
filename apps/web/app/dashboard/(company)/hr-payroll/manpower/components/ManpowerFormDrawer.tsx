//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\components\ManpowerFormDrawer.tsx
//=======================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Award,
  Briefcase,
  CalendarDays,
  Clock3,
  FileText,
  GraduationCap,
  Hash,
  IdCard,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Sparkles,
  UserRound,
} from "lucide-react";
import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";

import type {
  ManpowerFormValues,
  JabatanOption,
  Manpower,
} from "../types/manpower";

/* =====================================================
   PROPS
===================================================== */

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    values: ManpowerFormValues,
    documents: File[],
  ) => Promise<void> | void;
  initialValue?: Manpower | null;
  placementId: string;
  placementName: string;
  jabatan: JabatanOption[];
  submitting?: boolean;
}

/* =====================================================
   EMPTY FORM
===================================================== */

const EMPTY_FORM: ManpowerFormValues = {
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
};

/* =====================================================
   COMPONENT
===================================================== */

export default function ManpowerFormDrawer({
  open,
  onClose,
  onSubmit,
  initialValue = null,
  placementId,
  placementName,
  jabatan,
  submitting = false,
}: Props) {
  const [form, setForm] = useState<ManpowerFormValues>(EMPTY_FORM);

  const [documents, setDocuments] = useState<File[]>([]);

  const [emailError, setEmailError] = useState<string>();

  /* ===================================================
     LOAD INITIAL VALUE
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (initialValue) {
      setForm({
        nama: initialValue.nama ?? "",
        nik: initialValue.nik ?? "",
        npwp: initialValue.npwp ?? "",
        no_hp: initialValue.no_hp ?? "",
        tempat_lahir: initialValue.tempat_lahir ?? "",
        tanggal_lahir: initialValue.tanggal_lahir ?? "",
        email: initialValue.email ?? "",
        alamat: initialValue.alamat ?? "",
        pendidikan: initialValue.pendidikan ?? "",
        keahlian: initialValue.keahlian ?? "",
        pengalaman_tahun: String(initialValue.pengalaman_tahun ?? ""),
        sertifikasi: initialValue.sertifikasi ?? "",
        nomor_sertifikat: initialValue.nomor_sertifikat ?? "",
        unit_id: initialValue.unit_id ?? "",
        jabatan_id: initialValue.jabatan_id ?? "",
        alasan_penempatan: initialValue.alasan_penempatan ?? "",
      });
      setDocuments([]);
      return;
    }

    setForm({
      ...EMPTY_FORM,
      unit_id: placementId === "COMPANY" ? "" : placementId,
      jabatan_id: "",
    });
    setDocuments([]);
    setEmailError(undefined);
  }, [open, initialValue, placementId]);

  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const update = (key: keyof ManpowerFormValues, value: string) => {
    const normalizedValue =
      key === "nik" ? value.replace(/\D/g, "").slice(0, 16) : value;

    setForm((current) => ({
      ...current,
      [key]: normalizedValue,
    }));
  };

  /* ===================================================
     FORMAT NPWP
  =================================================== */

  const formatNPWP = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 15);

    const parts = [
      digits.slice(0, 2),
      digits.slice(2, 5),
      digits.slice(5, 8),
      digits.slice(8, 9),
      digits.slice(9, 12),
      digits.slice(12, 15),
    ];

    let result = parts[0];
    if (parts[1]) {
      result += `.${parts[1]}`;
    }
    if (parts[2]) {
      result += `.${parts[2]}`;
    }
    if (parts[3]) {
      result += `.${parts[3]}`;
    }
    if (parts[4]) {
      result += `-${parts[4]}`;
    }
    if (parts[5]) {
      result += `.${parts[5]}`;
    }
    return result;
  };

  /* ===================================================
		SUBMIT
	=================================================== */

  const handleSubmit = async () => {
    if (!form.email.trim()) {
      setEmailError("Email wajib diisi untuk menerima tautan password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setEmailError("Format email tidak valid.");
      return;
    }

    if (!form.nama.trim() || !form.jabatan_id) {
      return;
    }

    const unitId = placementId === "COMPANY" ? "" : placementId;

    const submitValues: ManpowerFormValues = {
      ...form,

      /*
       * Penempatan TIDAK boleh mengambil
       * nilai dari state form.
       *
       * Untuk CREATE:
       * placementId berasal dari card yang diklik.
       */
      unit_id: unitId,
      nama: form.nama.trim(),
      nik: form.nik.trim(),
      npwp: form.npwp.trim(),
      email: form.email.trim(),
      alamat: form.alamat.trim(),
    };

    await onSubmit(submitValues, documents);
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={initialValue ? "Edit Karyawan" : "Tambah Karyawan"}
      description={
        initialValue
          ? "Perbarui informasi data karyawan perusahaan."
          : "Masukkan informasi karyawan dan penempatan jabatan."
      }
      size="lg"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <div
          className="
            flex
            gap-2
          "
        >
          <ActionButton
            variant="outline"
            className="
              flex-1
              justify-center
            "
            onClick={onClose}
            disabled={submitting}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={submitting}
            disabled={
              submitting ||
              !form.nama.trim() ||
              !form.email.trim() ||
              !form.jabatan_id
            }
            onClick={handleSubmit}
          >
            {submitting
              ? "Menyimpan..."
              : initialValue
                ? "Update Karyawan"
                : "Simpan Karyawan"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">
        <section className="space-y-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 sm:p-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Data Karyawan
            </h3>
            <p className="mt-1 text-xs text-[var(--text-soft)]">
              Email diperlukan untuk mengirim tautan pembuatan password setelah
              data disetujui.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <TextInput
              label="Nama Karyawan"
              placeholder="Masukkan nama lengkap karyawan"
              iconLeft={<UserRound size={16} />}
              value={form.nama}
              onChange={(value) => update("nama", String(value))}
              required
            />
            <TextInput
              label="Tempat Lahir"
              placeholder="Masukkan kota tempat lahir"
              iconLeft={<MapPin size={16} />}
              value={form.tempat_lahir}
              onChange={(value) => update("tempat_lahir", String(value))}
            />
            <DatePicker
              label="Tanggal Lahir"
              placeholder="Pilih tanggal lahir"
              icon={<CalendarDays size={16} />}
              value={form.tanggal_lahir}
              onChange={(value) => update("tanggal_lahir", String(value ?? ""))}
              maxDate={new Date()}
            />
            <TextInput
              label="No. HP"
              placeholder="Contoh: 081234567890"
              iconLeft={<Phone size={16} />}
              value={form.no_hp}
              onChange={(value) => update("no_hp", String(value))}
            />
            <TextInput
              label="NIK"
              placeholder="Masukkan NIK 16 digit"
              iconLeft={<IdCard size={16} />}
              value={form.nik}
              inputMode="numeric"
              maxLength={16}
              pattern="[0-9]*"
              helperText="Maksimal 16 angka."
              onChange={(value) => update("nik", String(value))}
            />
            <TextInput
              label="NPWP"
              placeholder="__.___.___._-___.___"
              iconLeft={<FileText size={16} />}
              value={form.npwp}
              onChange={(value) => update("npwp", formatNPWP(String(value)))}
            />
            <TextInput
              label="Email"
              type="email"
              placeholder="nama@email.com"
              iconLeft={<Mail size={16} />}
              value={form.email}
              error={emailError}
              helperText={emailError}
              onChange={(value) => {
                update("email", String(value));
                setEmailError(undefined);
              }}
              required
            />
            <TextAreaInput
              label="Alamat"
              placeholder="Masukkan alamat lengkap karyawan"
              iconLeft={<MapPin size={16} />}
              value={form.alamat}
              onChange={(value) => update("alamat", String(value))}
              rows={1.5}
            />
          </div>
        </section>

        {/* =================================================
						PENEMPATAN
				================================================= */}

        <section
          className="
						rounded-2xl
						border
						border-[var(--border-soft)]
						bg-[var(--surface-soft)]
						p-4
						sm:p-5
					"
        >
          {/* =================================================
							PLACEMENT INFO
					================================================= */}

          <div
            className="
							mb-4
							flex
							items-center
							gap-3
							rounded-2xl
							border
							border-[var(--brand-primary)]/20
							bg-[var(--brand-primary-soft)]
							px-4
							py-3
						"
          >
            <div
              className="
								flex
								h-10
								w-10
								shrink-0
								items-center
								justify-center
								rounded-xl
								bg-[var(--card)]
								text-[var(--brand-primary)]
							"
            >
              <Building2 size={18} />
            </div>

            <div className="min-w-0">
              <p
                className="
									text-[10px]
									font-semibold
									uppercase
									tracking-[0.14em]
									text-[var(--text-soft)]
								"
              >
                Penambahan Karyawan Pada
              </p>

              <p
                className="
									mt-1
									truncate
									text-sm
									font-bold
									text-[var(--fg)]
								"
              >
                {placementName}
              </p>

              <p
                className="
									mt-0.5
									text-[10px]
									text-[var(--text-soft)]
								"
              >
                {placementId === "COMPANY" ? "Company" : "Unit Usaha"}
              </p>
            </div>
          </div>

          {/* =================================================
							JABATAN
					================================================= */}

          <div className="space-y-4">
            <SearchableSelect
              label="Jabatan"
              placeholder="Pilih jabatan karyawan"
              icon={<Briefcase size={16} />}
              value={form.jabatan_id}
              onChange={(value) => update("jabatan_id", String(value))}
              options={[
                {
                  value: "",
                  label: "Pilih Jabatan",
                },

                ...jabatan.map((item) => ({
                  value: item.id,
                  label: item.name,
                })),
              ]}
            />

            <TextAreaInput
              label="Alasan Penempatan"
              placeholder="Alasan penempatan karyawan"
              iconLeft={<MessageSquareText size={16} />}
              value={form.alasan_penempatan}
              onChange={(value) => update("alasan_penempatan", String(value))}
            />
          </div>
        </section>

        {/* =================================================
            PENDIDIKAN & KEAHLIAN
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Pendidikan & Keahlian
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Informasi kemampuan dan pengalaman profesional karyawan.
            </p>
          </div>

          <div className="space-y-4">
            <TextInput
              label="Pendidikan Terakhir"
              placeholder="Contoh: S1 Teknik Informatika"
              iconLeft={<GraduationCap size={16} />}
              value={form.pendidikan}
              onChange={(value) => update("pendidikan", String(value))}
            />

            <TextInput
              label="Keahlian"
              placeholder="Keahlian utama karyawan"
              iconLeft={<Sparkles size={16} />}
              value={form.keahlian}
              onChange={(value) => update("keahlian", String(value))}
            />

            <TextInput
              label="Pengalaman (Tahun)"
              placeholder="Jumlah tahun pengalaman"
              iconLeft={<Clock3 size={16} />}
              value={form.pengalaman_tahun}
              onChange={(value) => update("pengalaman_tahun", String(value))}
            />
          </div>
        </section>

        {/* =================================================
            SERTIFIKASI
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Sertifikasi
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Data sertifikasi atau kompetensi tambahan karyawan.
            </p>
          </div>
          <div className="space-y-4">
            <TextInput
              label="Nama Sertifikasi"
              placeholder="Nama sertifikasi"
              iconLeft={<Award size={16} />}
              value={form.sertifikasi}
              onChange={(value) => update("sertifikasi", String(value))}
            />

            <TextInput
              label="Nomor Sertifikat"
              placeholder="Nomor sertifikat"
              iconLeft={<Hash size={16} />}
              value={form.nomor_sertifikat}
              onChange={(value) => update("nomor_sertifikat", String(value))}
            />
          </div>
        </section>

        {/* =================================================
            DOKUMEN
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-5">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Dokumen Pendukung
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Upload dokumen pendukung karyawan.
            </p>
          </div>

          <UploadDocumentField
            value={documents}
            onChange={setDocuments}
            multiple
            accept="
              .pdf,
              .doc,
              .docx,
              .jpg,
              .jpeg,
              .png
            "
            helperText="
              Dokumen akan diproses saat data disimpan.
            "
            disabled={submitting}
          />
        </section>
      </div>
    </Drawer>
  );
}
