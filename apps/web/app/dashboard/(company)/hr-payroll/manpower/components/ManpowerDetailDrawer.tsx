//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\components\ManpowerDetailDrawer.tsx
//=======================================================================================

"use client";

import { useEffect, useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Building2,
  BriefcaseBusiness,
  XCircle,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";

import { getManpowerById } from "../services/manpowerService";
import type { Manpower } from "../types/manpower";


/* =====================================================
   PROPS
===================================================== */

interface Props {
  open: boolean;

  onClose: () => void;

  manpower: Manpower | null;
}


/* =====================================================
   HELPERS
===================================================== */

function formatDate(
  value?: string,
) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  ).format(date);
}

function formatDateTime(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function approvalStatusLabel(status: string) {
  switch (status) {
    case "approved":
      return "Disetujui";
    case "rejected":
      return "Ditolak";
    default:
      return "Menunggu";
  }
}

function approvalStatusClass(status: string) {
  switch (status) {
    case "approved":
      return "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]";
    case "rejected":
      return "border-[var(--danger)]/20 bg-[var(--danger)]/10 text-[var(--danger)]";
    default:
      return "border-[var(--warning)]/20 bg-[var(--warning)]/10 text-[var(--warning)]";
  }
}


/* =====================================================
   INFO ITEM
===================================================== */

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {

  return (
    <div
      className="
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        p-3
      "
    >

      <div
        className="
          flex
          items-start
          gap-3
        "
      >

        <div
          className="
            flex
            h-8
            w-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          {icon}
        </div>


        <div>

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
            className="
              mt-1
              text-sm
              font-medium
              text-[var(--fg)]
            "
          >
            {value || "-"}
          </p>

        </div>

      </div>

    </div>
  );
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ManpowerDetailDrawer({
  open,
  onClose,
  manpower,
}: Props) {
  const [detail, setDetail] = useState<Manpower | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(false);

  useEffect(() => {
    if (!open || !manpower) {
      setDetail(null);
      return;
    }

    let active = true;
    setDetail(null);
    setDetailError(false);
    setLoadingDetail(true);

    getManpowerById(manpower.id)
      .then((result) => {
        if (!active) return;
        if (result) {
          setDetail(result);
        } else {
          setDetailError(true);
        }
      })
      .catch((error) => {
        console.error("Gagal memuat detail Manpower:", error);
        if (active) setDetailError(true);
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [open, manpower?.id]);

  const record = detail ?? manpower;

  if (!record) {
    return null;
  }


  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Detail Karyawan"
      description="
        Informasi lengkap data manpower perusahaan.
      "
      size="lg"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <ActionButton
          variant="outline"
          className="
            w-full
            justify-center
          "
          onClick={onClose}
        >
          Tutup
        </ActionButton>
      }
    >

      <div
        className="
          space-y-5
        "
      >

        {/* HEADER */}

        <div
          className="
            rounded-2xl
            border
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
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <UserRound size={22}/>
            </div>


            <div>

              <h2
                className="
                  text-base
                  font-bold
                  text-[var(--fg)]
                "
              >
                {record.nama}
              </h2>


              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {record.email || "-"}
              </p>

            </div>

          </div>

        </div>



        {/* DATA PRIBADI */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >

          <h3
            className="
              mb-4
              text-sm
              font-semibold
            "
          >
            Data Pribadi
          </h3>


          <div
            className="
              grid
              gap-3
              sm:grid-cols-2
            "
          >

            <InfoItem
              icon={<UserRound size={15}/>}
              label="NIK"
              value={record.nik}
            />

            <InfoItem
              icon={<Phone size={15}/>}
              label="No HP"
              value={record.no_hp}
            />

            <InfoItem
              icon={<MapPin size={15}/>}
              label="Alamat"
              value={record.alamat}
            />

            <InfoItem
              icon={<Mail size={15}/>}
              label="Email"
              value={record.email}
            />

          </div>

        </section>



        {/* PENEMPATAN */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >

          <h3
            className="
              mb-4
              text-sm
              font-semibold
            "
          >
            Penempatan
          </h3>


          <div
            className="
              grid
              gap-3
              sm:grid-cols-2
            "
          >

            <InfoItem
              icon={<Building2 size={15}/>}
              label="Unit"
              value={record.penempatan_name}
            />


            <InfoItem
              icon={<BriefcaseBusiness size={15}/>}
              label="Jabatan"
              value={record.jabatan_name}
            />

          </div>

        </section>



        {/* DOKUMEN */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >

          <h3
            className="
              mb-4
              text-sm
              font-semibold
            "
          >
            Dokumen
          </h3>


          {record.documents?.length ? (

            <div className="space-y-2">

              {record.documents.map(
                (
                  doc,
                  index,
                ) => (

                <div
                  key={index}
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border
                    bg-[var(--surface)]
                    p-3
                  "
                >

                  <FileText size={16}/>

                  <span
                    className="
                      truncate
                      text-xs
                    "
                  >
                    {doc.filename || `Dokumen ${index + 1}`}
                  </span>

                </div>

              ))}

            </div>

          ) : (

            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              Belum ada dokumen.
            </p>

          )}

        </section>



        {/* SISTEM */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >

          <h3 className="mb-4 text-sm font-semibold">
            Informasi Sistem
          </h3>


          <InfoItem
            icon={<CalendarDays size={15}/>}
            label="Dibuat"
            value={
              formatDate(
                record.created_at,
              )
            }
          />

          <InfoItem
            icon={<CalendarDays size={15}/>}
            label="Status kepegawaian"
            value={record.employment_status === "inactive" ? "Nonaktif" : "Aktif"}
          />

          {record.employment_status === "inactive" && <InfoItem
            icon={<CalendarDays size={15}/>}
            label="Tanggal keluar"
            value={formatDate(record.tanggal_keluar ?? undefined)}
          />}

        </section>


        {/* RIWAYAT APPROVAL */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[var(--fg)]">
              Riwayat Approval Manpower
            </h3>
            <p className="mt-1 text-xs text-[var(--text-soft)]">
              Jejak pengajuan dan keputusan untuk data karyawan ini.
            </p>
          </div>

          {loadingDetail ? (
            <p className="text-xs text-[var(--text-soft)]">
              Memuat riwayat approval...
            </p>
          ) : detailError ? (
            <p className="text-xs text-[var(--danger)]">
              Riwayat approval gagal dimuat. Silakan tutup lalu buka detail kembali.
            </p>
          ) : record.approval_history?.length ? (
            <ol className="relative ml-2 space-y-4 border-l border-[var(--border-soft)] pl-5">
              {record.approval_history.map((item) => {
                const isApproved = item.status === "approved";
                const isRejected = item.status === "rejected";
                const StatusIcon = isApproved
                  ? CheckCircle2
                  : isRejected
                    ? XCircle
                    : Clock3;
                const actor =
                  item.requested_by_name ||
                  item.requested_by_email ||
                  "Pemohon tidak ditemukan";

                return (
                  <li key={item.id} className="relative">
                    <span
                      className={`absolute -left-[31px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border bg-[var(--surface)] ${approvalStatusClass(item.status)}`}
                    >
                      <StatusIcon size={13} />
                    </span>

                    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${approvalStatusClass(item.status)}`}
                        >
                          {approvalStatusLabel(item.status)}
                        </span>
                        <time className="text-[10px] text-[var(--text-soft)]">
                          Diajukan {formatDateTime(item.created_at)}
                        </time>
                      </div>

                      <dl className="mt-3 space-y-2 text-xs">
                        <div>
                          <dt className="text-[10px] text-[var(--text-soft)]">
                            Diajukan oleh
                          </dt>
                          <dd className="mt-0.5 font-medium text-[var(--fg)]">
                            {actor}
                          </dd>
                          {item.requested_by_name && item.requested_by_email && (
                            <dd className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                              {item.requested_by_email}
                            </dd>
                          )}
                        </div>

                        {(isApproved || isRejected) && (
                          <div>
                            <dt className="text-[10px] text-[var(--text-soft)]">
                              Diproses oleh
                            </dt>
                            <dd className="mt-0.5 font-medium text-[var(--fg)]">
                              {item.approved_by_name || "Approver tidak ditemukan"}
                            </dd>
                            {item.approved_by_email && (
                              <dd className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                                {item.approved_by_email}
                              </dd>
                            )}
                            {item.approved_at && (
                              <dd className="mt-0.5 text-[10px] text-[var(--text-soft)]">
                                {formatDateTime(item.approved_at)}
                              </dd>
                            )}
                          </div>
                        )}

                        {item.note?.trim() && (
                          <div className="border-t border-[var(--border-soft)] pt-2">
                            <dt className="text-[10px] text-[var(--text-soft)]">
                              Catatan
                            </dt>
                            <dd className="mt-0.5 whitespace-pre-wrap text-[var(--fg)]">
                              {item.note}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-xs text-[var(--text-soft)]">
              Belum ada riwayat approval untuk data ini.
            </p>
          )}
        </section>


      </div>

    </Drawer>
  );
}
