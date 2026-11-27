//================================================================
// apps\web\shared\base-features\customer-types\components\CustomerTypeDeleteModal.tsx
//================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  CustomerType,
} from "../types/customerType.types";


/* =====================================================
   PROPS
===================================================== */

interface CustomerTypeDeleteModalProps {
  open: boolean;

  onClose: () => void;

  onConfirm: () => void;

  customerType: CustomerType | null;

  deleting?: boolean;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerTypeDeleteModal({
  open,

  onClose,

  onConfirm,

  customerType,

  deleting = false,
}: CustomerTypeDeleteModalProps) {
  if (!customerType) {
    return null;
  }


  /* ===================================================
     OWNERSHIP
  =================================================== */

  const isTenant =
    Boolean(
      customerType.tenant_id,
    );

  const isCompany =
    Boolean(
      customerType.company_id,
    );

  const unitUuid =
    customerType.unit_uuid ??
    customerType.unit?.id ??
    null;


  /* ===================================================
     SCOPE LABEL
  =================================================== */

  const scopeLabel =
    isTenant
      ? "tenant"
      : unitUuid
        ? "unit usaha terkait"
        : "perusahaan";


  /* ===================================================
     WARNING DESCRIPTION
  =================================================== */

  const warningDescription =
    isTenant
      ? (
          <>
            Customer Type{" "}
            <strong
              className="
                text-[var(--fg)]
              "
            >
              {customerType.name}
            </strong>{" "}
            akan dihapus dari tenant.
          </>
        )
      : unitUuid
        ? (
            <>
              Customer Type{" "}
              <strong
                className="
                  text-[var(--fg)]
                "
              >
                {customerType.name}
              </strong>{" "}
              akan dihapus dari unit usaha
              terkait.
            </>
          )
        : (
            <>
              Customer Type{" "}
              <strong
                className="
                  text-[var(--fg)]
                "
              >
                {customerType.name}
              </strong>{" "}
              akan dihapus dari perusahaan.
            </>
          );


  /* ===================================================
     WARNING NOTE
  =================================================== */

  const warningNote =
    isTenant
      ? "Pastikan Customer Type ini tidak sedang digunakan oleh transaksi atau data customer sebelum menghapusnya."
      : isCompany && unitUuid
        ? "Pastikan Customer Type ini tidak sedang digunakan oleh transaksi atau data customer pada unit terkait sebelum menghapusnya."
        : "Pastikan Customer Type ini tidak sedang digunakan oleh transaksi atau data customer sebelum menghapusnya.";


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <BaseModal
      open={open}
      onClose={() => {
        if (!deleting) {
          onClose();
        }
      }}
      title="Konfirmasi Hapus Customer Type"
    >
      <div
        className="
          space-y-5
        "
      >

        {/* =================================================
            WARNING
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-4
          "
        >

          <p
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Hapus Customer Type?
          </p>


          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            {warningDescription}
          </p>


          <p
            className="
              mt-2
              text-[10px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            {warningNote}
          </p>

        </div>


        {/* =================================================
            SUMMARY
        ================================================= */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >

          <div
            className="
              grid
              grid-cols-1
              gap-3
              sm:grid-cols-2
            "
          >

            {/* NAMA */}

            <div>
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Nama
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
              >
                {
                  customerType.name
                }
              </p>
            </div>


            {/* KODE */}

            <div>
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Kode
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
              >
                {
                  customerType.code ||
                  "-"
                }
              </p>
            </div>


            {/* SCOPE */}

            <div
              className="
                sm:col-span-2
              "
            >
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Scope
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  font-medium
                  text-[var(--fg)]
                "
              >
                {scopeLabel}
              </p>
            </div>

          </div>

        </div>


        {/* =================================================
            ACTIONS
        ================================================= */}

        <div
          className="
            flex
            flex-col-reverse
            gap-2
            border-t
            border-[var(--border-soft)]
            pt-4
            sm:flex-row
            sm:justify-end
          "
        >

          <ActionButton
            variant="outline"
            disabled={
              deleting
            }
            onClick={
              onClose
            }
          >
            Batal
          </ActionButton>


          <ActionButton
            variant="danger"
            disabled={
              deleting
            }
            onClick={
              onConfirm
            }
          >
            {deleting
              ? "Menghapus..."
              : "Hapus Customer Type"}
          </ActionButton>

        </div>

      </div>
    </BaseModal>
  );
}