//========================================================================
// apps\web\app\dashboard\(company)\keuangan\permintaan-dana\[id]\page.tsx
//========================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  WalletCards,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import FundRequestSummary from "../components/FundRequestSummary";
import FundRequestStatus from "../components/FundRequestStatus";
import FundRequestTimeline from "../components/FundRequestTimeline";

/* =====================================================
   TYPES
===================================================== */

export type FundRequestStatusType =
  | "draft"
  | "submitted"
  | "pending"
  | "review"
  | "approved"
  | "rejected"
  | "paid"
  | "cancelled";

export type FundRequest = {
  id: string;

  budget_id?: string | null;
  budget_item_id?: string | null;

  amount: number;
  tax_amount?: number | string | null;
  total_amount?: number | string | null;
  description?: string | null;
  needed_date?: string | null;

  payment_method?: string | null;

  receiver_name?: string | null;
  receiver_phone?: string | null;

  invoice_number?: string | null;

  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;

  attachment_url?: string | null;

  status: FundRequestStatusType;

  created_at?: string | null;
  updated_at?: string | null;

  budget_name?: string | null;
  expense_category_name?: string | null;
  expense_type_name?: string | null;

  budget_amount?: number | null;
  realization_total?: number | null;

  requester_name?: string | null;
};

export type FundRequestTimelineItem = {
  id?: string;
  status: FundRequestStatusType;
  title: string;
  description?: string | null;
  user_name?: string | null;
  created_at?: string | null;
};

/* =====================================================
   HELPERS
===================================================== */

const getStatusLabel = (
  status: FundRequestStatusType,
) => {
  const labels: Record<
    FundRequestStatusType,
    string
  > = {
    draft: "Draft",
    submitted: "Diajukan",
    pending: "Menunggu Persetujuan",
    review: "Dalam Review",
    approved: "Disetujui",
    rejected: "Ditolak",
    paid: "Dibayar",
    cancelled: "Dibatalkan",
  };

  return labels[status] ?? status;
};

/* =====================================================
   PAGE
===================================================== */

export default function FundRequestDetailPage() {
  const router = useRouter();

  const params = useParams<{
    id: string;
  }>();

  const requestId = params.id;

  const [loading, setLoading] =
    useState(true);

  const [request, setRequest] =
    useState<FundRequest | null>(null);

  const [timeline, setTimeline] =
    useState<
      FundRequestTimelineItem[]
    >([]);
  const [attachmentError, setAttachmentError] = useState("");
  const [openingAttachment, setOpeningAttachment] = useState(false);

  /* =====================================================
     FETCH
  ===================================================== */

  useEffect(() => {
    if (!requestId) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const loadData = async () => {
      try {
        const response =
          await axios.get(
            `/company/accounting/fund-requests/${requestId}`,
          );

        if (!mounted) {
          return;
        }

        const data =
          response.data?.data ??
          response.data;

        setRequest(
          data?.request ??
            data ??
            null,
        );

        setTimeline(
          data?.timeline ??
            data?.histories ??
            [],
        );
      } catch (error) {
        console.error(
          "FETCH FUND REQUEST ERROR",
          error,
        );

        if (mounted) {
          setRequest(null);
          setTimeline([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [requestId]);

  /* =====================================================
     ACTIONS
  ===================================================== */

  const handleBack = () => {
    router.back();
  };

  const openAttachment = async () => {
    if (!request?.attachment_url || openingAttachment) return;
    const popup = window.open("about:blank", "_blank");
    setOpeningAttachment(true);
    try {
      const response = await axios.get(request.attachment_url, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      if (popup) popup.location.href = url;
      else window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      popup?.close();
      setAttachmentError("Lampiran belum dapat dibuka. Coba muat ulang halaman atau unggah ulang dokumen.");
    } finally {
      setOpeningAttachment(false);
    }
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <PageHeader
        title={
          request?.expense_type_name ??
          "Detail Permintaan Dana"
        }
        subtitle={
          request
            ? `Permintaan dana #${request.id}`
            : "Memuat detail permintaan dana..."
        }
        className="mt-6"        
        icon={
          <WalletCards size={22} />
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
            >
              Kembali
            </ActionButton>

          </div>
        }
      />

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <GlassCard
          className="
            flex
            min-h-[220px]
            items-center
            justify-center
          "
        >
          <div className="text-center">
            <span
              className="
                mx-auto
                block
                h-9
                w-9
                animate-spin
                rounded-full
                border-2
                border-[var(--border-soft)]
                border-t-[var(--primary)]
              "
            />

            <p
              className="
                mt-4
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Memuat permintaan dana
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Mohon tunggu sebentar...
            </p>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          NOT FOUND
      ================================================= */}

      {!loading && !request && (
        <GlassCard
          className="
            flex
            min-h-[240px]
            items-center
            justify-center
          "
        >
          <div className="text-center">
            <div
              className="
                mx-auto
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
              <FileText size={22} />
            </div>

            <p
              className="
                mt-4
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Permintaan dana tidak ditemukan
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Data yang Anda cari tidak
              tersedia atau sudah dihapus.
            </p>

            <div className="mt-5">
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                onClick={handleBack}
              >
                Kembali
              </ActionButton>
            </div>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          CONTENT
      ================================================= */}

      {!loading && request && (
        <>
          {/* SUMMARY */}

          <FundRequestSummary
            request={request}
          />

          {/* STATUS */}

          <FundRequestStatus
            status={request.status}
            label={getStatusLabel(
              request.status,
            )}
          />

          {/* DETAIL */}

          <GlassCard className="space-y-6">
            <div
              className="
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
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <FileText size={17} />
              </div>

              <div>
                <h2
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Detail Permintaan
                </h2>

                <p
                  className="
                    mt-0.5
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Informasi lengkap pengajuan
                  dana.
                </p>
              </div>
            </div>

            <div
              className="
                grid
                gap-4
                md:grid-cols-2
                lg:grid-cols-3
              "
            >
              <DetailItem
                label="Kategori Anggaran"
                value={
                  request.expense_category_name ??
                  "-"
                }
              />

              <DetailItem
                label="Jenis Anggaran"
                value={
                  request.expense_type_name ??
                  "-"
                }
              />

              <DetailItem
                label="Nama Pengaju"
                value={
                  request.requester_name ??
                  "-"
                }
              />

              <DetailItem
                label="Nama Penerima"
                value={
                  request.receiver_name ??
                  "-"
                }
              />

              <DetailItem
                label="No. HP Penerima"
                value={
                  request.receiver_phone ??
                  "-"
                }
              />

              <DetailItem
                label="Tanggal Kebutuhan"
                value={
                  request.needed_date ??
                  "-"
                }
              />

              <DetailItem
                label="Metode Pembayaran"
                value={
                  request.payment_method ??
                  "-"
                }
              />

              <DetailItem
                label="No. Invoice"
                value={
                  request.invoice_number ??
                  "-"
                }
              />

              {request.payment_method ===
                "transfer" && (
                <>
                  <DetailItem
                    label="Nama Bank"
                    value={
                      request.bank_name ??
                      "-"
                    }
                  />

                  <DetailItem
                    label="No. Rekening"
                    value={
                      request.bank_account ??
                      "-"
                    }
                  />

                  <DetailItem
                    label="Atas Nama"
                    value={
                      request.bank_account_name ??
                      "-"
                    }
                  />
                </>
              )}
            </div>

            {/* DESCRIPTION */}

            <div
              className="
                border-t
                border-[var(--border-soft)]
                pt-5
              "
            >
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Keterangan
              </p>

              <p
                className="
                  mt-2
                  whitespace-pre-wrap
                  text-sm
                  leading-6
                  text-[var(--fg)]
                "
              >
                {request.description ||
                  "Tidak ada keterangan."}
              </p>
            </div>

            {/* ATTACHMENT */}

            {request.attachment_url && (
              <div
                className="
                  border-t
                  border-[var(--border-soft)]
                  pt-5
                "
              >
                <p
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Dokumen Lampiran
                </p>

                <ActionButton variant="outline" onClick={() => void openAttachment()} disabled={openingAttachment}>
                  {openingAttachment ? "Membuka Lampiran..." : "Pratinjau Lampiran"}
                </ActionButton>
              </div>
            )}
          </GlassCard>

          {/* TIMELINE */}

          <FundRequestTimeline
            items={timeline}
          />
        </>
      )}
      <BaseModal open={Boolean(attachmentError)} onClose={() => setAttachmentError("")} title="Lampiran Gagal Dibuka" size="sm" footer={<ActionButton variant="primary" onClick={() => setAttachmentError("")}>Tutup</ActionButton>}>
        <p className="text-sm leading-6 text-[var(--text-soft)]">{attachmentError}</p>
      </BaseModal>
    </div>
  );
}

/* =====================================================
   DETAIL ITEM
===================================================== */

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >
      <p
        className="
          text-[10px]
          font-semibold
          uppercase
          tracking-[0.14em]
          text-[var(--text-soft)]
        "
      >
        {label}
      </p>

      <p
        className="
          mt-1
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        {value}
      </p>
    </div>
  );
}
