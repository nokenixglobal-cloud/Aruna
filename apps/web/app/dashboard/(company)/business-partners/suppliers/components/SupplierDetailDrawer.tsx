//===============================================================================================
// apps\web\app\dashboard\(company)\business-partners\suppliers\components\SupplierDetailDrawer.tsx
//===============================================================================================

"use client";

import {
  Building2,
  FileText,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Landmark,
  BadgeCheck,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type { Supplier } from "./SupplierFormDrawer";

/* =====================================================
   PROPS
===================================================== */

interface SupplierDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  supplier: Supplier | null;
}

/* =====================================================
   HELPERS
===================================================== */

function formatDate(value?: string) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getFileName(url: string) {
  try {
    const pathname = new URL(url).pathname;
    const name = pathname.split("/").pop();

    return name || "Dokumen";
  } catch {
    return (
      url.split("/").pop() ||
      "Dokumen"
    );
  }
}

/* =====================================================
   INFO ITEM
===================================================== */

function InfoItem({
  icon,
  label,
  value,
  fullWidth = false,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={`
        rounded-xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        p-3
        ${fullWidth ? "sm:col-span-2" : ""}
      `}
    >
      <div className="flex items-start gap-3">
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

        <div className="min-w-0 flex-1">
          <p
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              break-words
              text-sm
              font-medium
              leading-5
              text-[var(--fg)]
            "
          >
            {value?.trim() || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   SECTION
===================================================== */

function DetailSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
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
      <div className="mb-4">
        <h3
          className="
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          {title}
        </h3>

        {description && (
          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}

/* =====================================================
   COMPONENT
===================================================== */

export default function SupplierDetailDrawer({
  open,
  onClose,
  supplier,
}: SupplierDetailDrawerProps) {
  if (!supplier) {
    return null;
  }

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const isActive =
    supplier.is_active !== false;

  const documents =
    Array.isArray(
      supplier.document_urls,
    )
      ? supplier.document_urls.filter(
          Boolean,
        )
      : [];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Detail Supplier"
      description="Informasi lengkap supplier perusahaan."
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
      <div className="space-y-5">

        {/* =================================================
            SUPPLIER HEADER
        ================================================= */}

        <div
          className="
            overflow-hidden
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
          "
        >
          <div
            className="
              flex
              items-start
              justify-between
              gap-4
              p-5
            "
          >
            <div
              className="
                flex
                min-w-0
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <Building2 size={22} />
              </div>

              <div className="min-w-0">
                <h2
                  className="
                    truncate
                    text-base
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {supplier.name}
                </h2>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-xs
                    text-[var(--text-soft)]
                  "
                >
                  {supplier.legal_name ||
                    "Nama legal belum diisi"}
                </p>
              </div>
            </div>

            {/* STATUS */}

            <div
              className="
                flex
                shrink-0
                items-center
                gap-2
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                py-1.5
              "
            >
              <span
                className={`
                  h-2
                  w-2
                  rounded-full
                  ${
                    isActive
                      ? "bg-[var(--success)]"
                      : "bg-[var(--text-soft)]"
                  }
                `}
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {isActive
                  ? "Aktif"
                  : "Tidak Aktif"}
              </span>
            </div>
          </div>
        </div>

        {/* =================================================
            IDENTITAS & LEGALITAS
        ================================================= */}

        <DetailSection
          title="Identitas & Legalitas"
          description="Informasi identitas dan legalitas supplier."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={<Building2 size={15} />}
              label="Nama Supplier"
              value={supplier.name}
            />

            <InfoItem
              icon={<Building2 size={15} />}
              label="Nama Legal / Perusahaan"
              value={supplier.legal_name}
            />

            <InfoItem
              icon={<BadgeCheck size={15} />}
              label="NPWP"
              value={supplier.npwp}
            />

            <InfoItem
              icon={<BadgeCheck size={15} />}
              label="NIB"
              value={supplier.nib}
            />
          </div>
        </DetailSection>

        {/* =================================================
            KONTAK
        ================================================= */}

        <DetailSection
          title="Kontak & Alamat"
          description="Informasi komunikasi supplier."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={<Phone size={15} />}
              label="No. Telepon"
              value={supplier.phone}
            />

            <InfoItem
              icon={<Mail size={15} />}
              label="Email"
              value={supplier.email}
            />

            <InfoItem
              icon={<MapPin size={15} />}
              label="Alamat"
              value={supplier.address}
              fullWidth
            />
          </div>
        </DetailSection>

        {/* =================================================
            PIC
        ================================================= */}

        <DetailSection
          title="PIC Supplier"
          description="Contact person yang dapat dihubungi."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={<UserRound size={15} />}
              label="Nama PIC"
              value={supplier.pic_name}
            />

            <InfoItem
              icon={<Phone size={15} />}
              label="No. HP PIC"
              value={supplier.pic_phone}
            />
          </div>
        </DetailSection>

        {/* =================================================
            BANK
        ================================================= */}

        <DetailSection
          title="Rekening Bank"
          description="Informasi rekening yang digunakan untuk pembayaran supplier."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={<Landmark size={15} />}
              label="Nama Bank"
              value={supplier.bank_name}
            />

            <InfoItem
              icon={<BadgeCheck size={15} />}
              label="No. Rekening"
              value={supplier.bank_account}
            />

            <InfoItem
              icon={<UserRound size={15} />}
              label="Atas Nama Rekening"
              value={
                supplier.bank_account_name
              }
              fullWidth
            />
          </div>
        </DetailSection>

        {/* =================================================
            DOKUMEN
        ================================================= */}

        <DetailSection
          title="Dokumen Pendukung"
          description="Dokumen yang berkaitan dengan supplier."
        >
          {documents.length > 0 ? (
            <div className="space-y-2">
              {documents.map(
                (url, index) => {
                  const fileName =
                    getFileName(url);

                  return (
                    <div
                      key={`${url}-${index}`}
                      className="
                        flex
                        items-center
                        justify-between
                        gap-3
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
                          min-w-0
                          items-center
                          gap-3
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
                            rounded-lg
                            bg-[var(--brand-primary-soft)]
                            text-[var(--primary)]
                          "
                        >
                          <FileText
                            size={17}
                          />
                        </div>

                        <div className="min-w-0">
                          <p
                            className="
                              text-xs
                              font-semibold
                              text-[var(--fg)]
                            "
                          >
                            Dokumen{" "}
                            {index + 1}
                          </p>

                          <p
                            className="
                              mt-0.5
                              truncate
                              text-[10px]
                              text-[var(--text-soft)]
                            "
                            title={url}
                          >
                            {fileName}
                          </p>
                        </div>
                      </div>

                      <a
                        href={`${API.replace(/\/api$/, "")}${url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="
                          flex
                          h-9
                          w-9
                          shrink-0
                          items-center
                          justify-center
                          rounded-lg
                          border
                          border-[var(--border-soft)]
                          text-[var(--text-soft)]
                          transition-colors
                          hover:border-[var(--primary)]/30
                          hover:bg-[var(--brand-primary-soft)]
                          hover:text-[var(--primary)]
                        "
                        aria-label={`Buka ${fileName}`}
                        title="Buka dokumen"
                      >
                        <ExternalLink size={15} />
                      </a>
                    </div>
                  );
                },
              )}
            </div>
          ) : (
            <div
              className="
                flex
                flex-col
                items-center
                justify-center
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-8
                text-center
              "
            >
              <FileText
                size={22}
                className="text-[var(--text-soft)]"
              />

              <p
                className="
                  mt-2
                  text-xs
                  font-medium
                  text-[var(--fg)]
                "
              >
                Belum ada dokumen
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Dokumen pendukung belum
                tersedia.
              </p>
            </div>
          )}
        </DetailSection>

        {/* =================================================
            CATATAN
        ================================================= */}

        <DetailSection
          title="Catatan"
          description="Informasi tambahan mengenai supplier."
        >
          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-4
              py-3
            "
          >
            <p
              className="
                whitespace-pre-wrap
                text-sm
                leading-6
                text-[var(--fg)]
              "
            >
              {supplier.notes?.trim() ||
                "Tidak ada catatan."}
            </p>
          </div>
        </DetailSection>

        {/* =================================================
            INFORMASI SISTEM
        ================================================= */}

        <DetailSection
          title="Informasi Sistem"
          description="Informasi pencatatan data supplier."
        >
          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >
            <InfoItem
              icon={<CalendarDays size={15} />}
              label="Dibuat"
              value={formatDate(
                supplier.created_at,
              )}
            />

            <InfoItem
              icon={<CalendarDays size={15} />}
              label="Terakhir Diperbarui"
              value={formatDate(
                supplier.updated_at,
              )}
            />
          </div>
        </DetailSection>

      </div>
    </Drawer>
  );
}