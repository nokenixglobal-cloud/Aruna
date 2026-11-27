//==================================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\domains\ManpowerDetail.tsx
//==================================================================================

"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  FileBadge2,
  IdCard,
  MapPin,
  UserRound,
  Download,
  ExternalLink,
  FileText,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

/* ================= API ================= */

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

/* ================= HELPER ================= */

const formatDate = (
  value: unknown,
) => {
  if (!value) {
    return "-";
  }

  return new Date(
    String(value),
  ).toLocaleDateString("id-ID");
};

const formatDateTime = (
  value: unknown,
) => {
  if (!value) {
    return "-";
  }

  return new Date(
    String(value),
  ).toLocaleString("id-ID");
};

/* ================= ROW ================= */

const Row = ({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) => (
  <div
    className="
      grid
      grid-cols-1
      gap-1
      py-2.5
      sm:grid-cols-[180px_12px_1fr]
      sm:gap-y-0
    "
  >
    <span
      className="
        text-xs
        font-medium
        text-[var(--text-soft)]
      "
    >
      {label}
    </span>

    <span
      className="
        hidden
        text-xs
        text-[var(--text-soft)]
        sm:block
      "
    >
      :
    </span>

    <span
      className="
        min-w-0
        break-words
        text-sm
        font-medium
        text-[var(--fg)]
      "
    >
      {value ?? "-"}
    </span>
  </div>
);
/* ================= SECTION ================= */

function DetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <GlassCard className="overflow-hidden">
      <div
        className="
          mb-3
          flex
          items-center
          gap-3
          border-b
          border-[var(--border-soft)]
          pb-4
        "
      >
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border-soft)]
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

      <div
        className="
          divide-y
          divide-[var(--border-soft)]
        "
      >
        {children}
      </div>
    </GlassCard>
  );
}

/* ================= COMPONENT ================= */

export default function ManpowerDetail({
  entityId,
  initialData,
}: {
  entityId: string;
  initialData?: Record<string, any> | null;
}) {
  const [data, setData] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);
  const [busyDocument, setBusyDocument] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState("");

  const documentFileUrl = (document: any) =>
    `${API}/company/manpower/documents/${encodeURIComponent(entityId)}/${encodeURIComponent(document.id)}/file`;

  const fetchDocument = async (document: any) => {
    const response = await fetch(
      documentFileUrl(document),
      { credentials: "include" },
    );
    if (!response.ok) throw new Error("Dokumen tidak dapat diakses.");
    return response.blob();
  };

  const downloadDocument = async (document: any) => {
    setBusyDocument(document.id);
    setDocumentError("");
    try {
      const blob = await fetchDocument(document);
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement("a");
      anchor.href = url;
      anchor.download = document.filename || "dokumen-manpower";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDocumentError("Unduhan dokumen gagal. Silakan coba lagi.");
    } finally {
      setBusyDocument(null);
    }
  };

  /* ================= FETCH MANPOWER ================= */

  useEffect(() => {
    if (!entityId) {
      return;
    }

    if (initialData) {
      setData(initialData);
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(
      `${API}/company-hrd/manpower/${entityId}`,
      {
        credentials: "include",
      },
    )
      .then((res) => res.json())
      .then((res) => {
        setData(
          res?.data ?? res,
        );
      })
      .catch(() => {
        setData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [entityId, initialData]);

  /* ================= LOADING ================= */

  if (loading) {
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
          p-5
          text-sm
          text-[var(--text-muted)]
        "
      >
        <span
          className="
            h-4
            w-4
            animate-spin
            rounded-full
            border-2
            border-[var(--border-soft)]
            border-t-[var(--primary)]
          "
        />

        <span>
          Memuat detail Man Power…
        </span>
      </div>
    );
  }

  /* ================= EMPTY ================= */

  if (!data) {
    return (
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-6
          py-10
          text-center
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
            bg-[var(--danger)]/10
            text-[var(--danger)]
          "
        >
          <UserRound size={20} />
        </div>

        <p
          className="
            mt-3
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Data Man Power tidak ditemukan
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-soft)]
          "
        >
          Detail data yang diminta tidak tersedia.
        </p>
      </div>
    );
  }

  const approvalStatus = String(data.status ?? "pending").toLowerCase();
  const approvalStatusLabel = approvalStatus === "approved"
    ? "Disetujui"
    : approvalStatus === "rejected"
      ? "Ditolak"
      : "Menunggu Persetujuan";
  const isApproved = approvalStatus === "approved";
  const isRejected = approvalStatus === "rejected";

  return (
    <>
    <div
      className="
        space-y-5
        text-[var(--fg)]
      "
    >
      {/* ================= STATUS ================= */}

      <div
        className="
          flex
          flex-col
          gap-4
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <BriefcaseBusiness size={18} />
          </div>

          <div>
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail Man Power
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Informasi personal, kompetensi, dan penempatan.
            </p>
          </div>
        </div>

        <div
          className={`
            inline-flex
            w-fit
            items-center
            gap-2
            rounded-full
            border
            px-3
            py-1.5
            text-[10px]
            font-semibold
            ${
              isApproved
                ? `
                  border-[var(--success)]/25
                  bg-[var(--success)]/10
                  text-[var(--success)]
                `
                : isRejected
                  ? `
                  border-[var(--danger)]/25
                  bg-[var(--danger)]/10
                  text-[var(--danger)]
                `
                  : `
                    border-amber-500/25
                    bg-amber-500/10
                    text-amber-600
                  `
            }
          `}
        >
          <span
            className={`
              h-1.5
              w-1.5
              rounded-full
              ${isApproved ? "bg-[var(--success)]" : isRejected ? "bg-[var(--danger)]" : "bg-amber-500"}
            `}
          />

          {approvalStatusLabel}
        </div>
      </div>

      {/* ================= DATA UTAMA ================= */}

      <DetailSection
        title="Data Utama"
        icon={UserRound}
      >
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
      </DetailSection>

      {/* ================= DATA IDENTITAS ================= */}

      <DetailSection
        title="Data Identitas"
        icon={IdCard}
      >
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
          value={formatDate(
            data.tanggal_lahir,
          )}
        />
      </DetailSection>

      {/* ================= KOMPETENSI ================= */}

      <DetailSection
        title="Kompetensi"
        icon={FileBadge2}
      >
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
          value={`${data.pengalaman_tahun ?? 0} tahun`}
        />

        <Row
          label="Sertifikasi"
          value={data.sertifikasi}
        />

        <Row
          label="Nomor Sertifikat"
          value={data.nomor_sertifikat}
        />
      </DetailSection>

      {/* ================= PENEMPATAN ================= */}

      <DetailSection
        title="Penempatan & Metadata"
        icon={MapPin}
      >
        <Row
          label="Jabatan"
          value={data.jabatan_name}
        />

        <Row
          label="Tipe Penempatan"
          value={data.penempatan_type}
        />

        <Row
          label="Nama Penempatan"
          value={data.penempatan_name}
        />

        <Row
          label="Alasan Penempatan"
          value={data.alasan_penempatan}
        />

        <Row
          label="Status Aktif"
          value={data.employment_status === "inactive" ? "Tidak aktif bekerja" : "Aktif bekerja"}
        />

        <Row
          label="Dibuat"
          value={formatDateTime(
            data.created_at,
          )}
        />

        <Row
          label="Terakhir Update"
          value={formatDateTime(
            data.updated_at,
          )}
        />
      </DetailSection>

      <GlassCard className="overflow-hidden">
        <div className="mb-3 flex items-center gap-3 border-b border-[var(--border-soft)] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><FileText size={16} /></div>
          <div><h3 className="text-sm font-semibold text-[var(--fg)]">Dokumen Pendukung</h3><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Periksa lampiran yang disertakan dalam pengajuan.</p></div>
        </div>
        {documentError && <p role="alert" className="mb-2 rounded-lg bg-[var(--danger)]/10 px-3 py-2 text-xs text-[var(--danger)]">{documentError}</p>}
        {Array.isArray(data.documents) && data.documents.length ? <div className="divide-y divide-[var(--border-soft)]">
          {data.documents.map((document: any) => {
            const canOpenInline = document.mime === "application/pdf" || String(document.mime).startsWith("image/");
            return <div key={document.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-[var(--primary)]"><FileText size={16} /></div><div className="min-w-0"><p className="break-all text-xs font-semibold text-[var(--fg)]">{document.filename}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">{document.mime} · {(Number(document.size || 0) / 1024).toLocaleString("id-ID", { maximumFractionDigits: 0 })} KB</p></div></div>
              <div className="flex shrink-0 gap-2">
                {canOpenInline && <a href={documentFileUrl(document)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-[var(--primary)] transition hover:border-[var(--primary)]/30 hover:bg-[var(--brand-primary-soft)]" aria-label={`Buka ${document.filename} di tab baru`}><ExternalLink size={14} />Lihat</a>}
                <button type="button" disabled={busyDocument === document.id} onClick={() => void downloadDocument(document)} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] px-3 py-2 text-xs font-semibold text-[var(--fg)] disabled:opacity-50"><Download size={14} />Unduh</button>
              </div>
            </div>;
          })}
        </div> : <p className="py-2 text-xs text-[var(--text-soft)]">Tidak ada dokumen yang dilampirkan.</p>}
      </GlassCard>

    </div>
    </>
  );
}
