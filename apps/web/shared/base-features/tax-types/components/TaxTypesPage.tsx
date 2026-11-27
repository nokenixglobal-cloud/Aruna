//======================================================
// apps/web/app/dashboard/(company)/keuangan/pengaturan/tax-types/components/TaxTypesPage.tsx
//======================================================

"use client";

import {
  useState,
} from "react";

import {
  ArrowLeft,
  Plus,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import PageHeader
  from "@/components/ui/common/PageHeader";

import ActionButton
  from "@/components/ui/buttons/ActionButton";

import EmptyState
  from "@/components/ui/common/EmptyState";

import GlassCard
  from "@/components/ui/cards/GlassCard";

import Drawer
  from "@/components/Drawer";

import BaseModal
  from "@/components/modals/BaseModal";

import TextInput
  from "@/components/ui/forms/TextInput";

import IconAction
  from "@/components/ui/buttons/IconAction";

import TaxTypeForm
  from "./TaxTypeForm";

import TaxTypeRow
  from "./TaxTypeRow";

import useTaxTypes
  from "../hooks/useTaxTypes";

import type {
  TaxType,
  TaxTypeMode,
} from "../types/tax-types.types";


/* =====================================================
   CATEGORY META
===================================================== */

const CATEGORY_META = {
  PPN: {
    label: "PPN",
    title: "Pajak Pertambahan Nilai",
  },

  PPh: {
    label: "PPh",
    title: "Pajak Penghasilan",
  },
} as const;

type TaxCategory =
  keyof typeof CATEGORY_META;


/* =====================================================
   COMPONENT
===================================================== */

export default function TaxTypesPage({ mode = "COMPANY" }: { mode?: TaxTypeMode }) {

  const router =
    useRouter();

  const tax =
    useTaxTypes(mode);

  const isSystemMode = mode === "SYSTEM";
  const scopeLabel = isSystemMode ? "operasional system" : "perusahaan";
  const action = tax.actionTarget?.action;
  const actionTaxType = tax.taxTypes.find((item) => item.id === tax.actionTarget?.id);
  const actionName = actionTaxType?.name || tax.form.name || "jenis pajak ini";
  const requiresOwnerPassword = !isSystemMode && (action === "toggle" || action === "delete");

  const confirmationMessage = action === "create"
    ? `Simpan jenis pajak baru “${tax.form.name || "Belum diberi nama"}” untuk ${scopeLabel}?`
    : action === "update"
      ? `Simpan perubahan pada jenis pajak “${tax.form.name || actionName}”?`
      : action === "delete"
        ? `Hapus jenis pajak “${actionName}”? Tindakan ini tidak dapat dibatalkan.`
        : action === "toggle"
          ? `${tax.actionTarget?.nextStatus ? "Aktifkan" : "Nonaktifkan"} jenis pajak “${actionName}”?`
          : "Pilih aksi yang akan dikonfirmasi.";

  const confirmationButtonLabel = action === "create"
    ? "Simpan Pajak"
    : action === "update"
      ? "Simpan Perubahan"
      : action === "delete"
        ? "Hapus Pajak"
        : tax.actionTarget?.nextStatus
          ? "Aktifkan Pajak"
          : "Nonaktifkan Pajak";


  /* ===================================================
     CATEGORY EXPAND STATE
  =================================================== */

  const [
    expandedCategories,
    setExpandedCategories,
  ] = useState<
    Record<TaxCategory, boolean>
  >({
    PPN: true,
    PPh: true,
  });


  /* ===================================================
     TOGGLE CATEGORY
  =================================================== */

  const toggleCategory = (
    category: TaxCategory,
  ) => {

    setExpandedCategories(
      (previous) => ({
        ...previous,

        [category]:
          !previous[category],
      }),
    );
  };


  /* ===================================================
     OPEN CREATE BY CATEGORY
  =================================================== */

  const openCreateByCategory = (
    category: TaxCategory,
  ) => {

    tax.openCreate(
      category,
    );
  };


  /* ===================================================
     GROUP TAX TYPES
  =================================================== */

  const groupedTaxTypes: Record<
    TaxCategory,
    TaxType[]
  > = {
    PPN: tax.taxTypes.filter(
      (item) =>
        item.category === "PPN",
    ),

    PPh: tax.taxTypes.filter(
      (item) =>
        item.category === "PPh",
    ),
  };


  /* ===================================================
     ACTION ERROR HANDLER
  =================================================== */

  const handleConfirmAction =
    async () => {

      try {

        await tax.confirmAction();

      } catch (error) {

        console.error(
          "TAX TYPE ACTION FAILED",
          error,
        );

        alert(
          "Aksi gagal diproses.",
        );
      }
    };


  /* ===================================================
     RENDER
  =================================================== */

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
          PAGE HEADER
      ================================================= */}

      <PageHeader
        title={isSystemMode ? "Jenis Pajak System" : "Jenis Pajak"}
        subtitle={isSystemMode
          ? "Kelola jenis pajak untuk operasional dan tagihan platform Aruna."
          : "Kelola jenis pajak yang digunakan oleh perusahaan."}
        icon={
          <ReceiptText size={24} />
        }
        className="mt-6"
        actions={!isSystemMode ? (
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        ) : undefined}
      />


      {/* =================================================
          LIST
      ================================================= */}

      {tax.loading ? (

        <GlassCard
          className="
            flex
            items-center
            justify-center
            gap-3
            p-10
          "
        >

          <span
            className="
              h-5
              w-5
              animate-spin
              rounded-full
              border-2
              border-[var(--border-soft)]
              border-t-[var(--primary)]
            "
          />

          <span
            className="
              text-sm
              text-[var(--text-soft)]
            "
          >
            Memuat jenis pajak...
          </span>

        </GlassCard>

      ) : (

        <div
          className="
            space-y-4
          "
        >

          {(
            Object.keys(
              CATEGORY_META,
            ) as TaxCategory[]
          ).map(
            (category) => {

              const items =
                groupedTaxTypes[
                  category
                ];

              const meta =
                CATEGORY_META[
                  category
                ];

              const isExpanded =
                expandedCategories[
                  category
                ];

              return (
                <GlassCard
                  key={category}
                  className="
                    overflow-hidden
                    p-0
                  "
                >

                  {/* =====================================
                      CATEGORY HEADER
                  ===================================== */}

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      gap-3
                      border-b
                      border-[var(--border-soft)]
                      px-4
                      py-3
                    "
                  >

                    <div
                      className="
                        flex
                        min-w-0
                        items-center
                        gap-2
                      "
                    >

                      <IconAction
                        variant={
                          isExpanded
                            ? "chevron-down"
                            : "chevron-right"
                        }
                        style="ghost"
                        size="sm"
                        onClick={() =>
                          toggleCategory(
                            category,
                          )
                        }
                      />

                      <div
                        className="
                          min-w-0
                        "
                      >

                        <div
                          className="
                            flex
                            flex-wrap
                            items-center
                            gap-2
                          "
                        >

                          <span
                            className="
                              text-sm
                              font-bold
                              text-[var(--fg)]
                            "
                          >
                            {meta.label}
                          </span>

                          <span
                            className="
                              text-xs
                              text-[var(--text-soft)]
                            "
                          >
                            |
                          </span>

                          <span
                            className="
                              text-xs
                              font-medium
                              text-[var(--text-soft)]
                            "
                          >
                            {meta.title}
                          </span>

                        </div>

                        <p
                          className="
                            mt-0.5
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          {items.length} jenis pajak
                        </p>

                      </div>

                    </div>

                  </div>


                  {/* =====================================
                      CATEGORY CONTENT
                  ===================================== */}

                  {isExpanded && (

                    <>

                      {/* ===================================
                          EMPTY STATE
                      =================================== */}

                      {items.length === 0 ? (

                        <EmptyState
                          variant="compact"
                          title={`Belum ada jenis pajak ${category}`}
                          description={`
                            Belum ada jenis pajak yang
                            terdaftar pada kategori
                            ${meta.title}.
                          `}
                          actionLabel="Tambah Jenis Pajak"
                          onAction={() =>
                            openCreateByCategory(
                              category,
                            )
                          }
                          className="
                            px-4
                            py-8
                          "
                        />

                      ) : (

                        <>
                          {/* =============================
                              TAX TYPE LIST
                          ============================= */}

                          <div
                            className="
                              space-y-2
                              p-3
                            "
                          >

                            {items.map(
                              (
                                taxType,
                                index,
                              ) => (

                                <TaxTypeRow
                                  key={
                                    taxType.id
                                  }

                                  taxType={
                                    taxType
                                  }

                                  index={
                                    index
                                  }

                                  onEdit={
                                    (item) =>
                                      tax.openEdit(
                                        item,
                                      )
                                  }

                                  onToggle={
                                    (item) =>
                                      tax.toggleTax(
                                        item.id,
                                        !item.isActive,
                                      )
                                  }

                                  onDelete={
                                    (item) =>
                                      tax.deleteTax(
                                        item.id,
                                      )
                                  }
                                />

                              ),
                            )}

                          </div>


                          {/* =============================
                              ADD BUTTON
                              ONLY WHEN DATA EXISTS
                          ============================= */}

                          <div
                            className="
                              flex
                              justify-end
                              border-t
                              border-[var(--border-soft)]
                              px-3
                              py-3
                            "
                          >

                            <ActionButton
                              variant="outline"
                              icon={Plus}
                              onClick={() =>
                                openCreateByCategory(
                                  category,
                                )
                              }
                            >
                              Tambah Jenis Pajak
                            </ActionButton>

                          </div>

                        </>

                      )}

                    </>

                  )}

                </GlassCard>
              );
            },
          )}

        </div>

      )}


      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <Drawer
        open={
          tax.openForm
        }

        onClose={
          tax.closeForm
        }

        title={
          tax.editingId
            ? "Edit Jenis Pajak"
            : "Jenis Pajak Baru"
        }

        description={
          tax.editingId
            ? `Edit jenis pajak ${
                tax.form.category || ""
              } untuk ${scopeLabel}.`
            : `Tambahkan jenis pajak ${
                tax.form.category || ""
              } untuk ${scopeLabel}.`
        }

        size="md"

        contentClassName="
          px-4
          pb-6
          pt-4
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
              disabled={
                tax.saving
              }
              onClick={
                tax.closeForm
              }
            >
              Batal
            </ActionButton>


            <ActionButton
              variant="primary"
              className="
                flex-1
                justify-center
              "
              loading={
                tax.saving
              }
              disabled={
                tax.saving ||
                !tax.isValidForm
              }
              onClick={
                tax.submit
              }
            >
              {tax.editingId
                ? "Simpan Perubahan"
                : "Simpan Pajak"}
            </ActionButton>

          </div>
        }
      >

        <TaxTypeForm
          form={
            tax.form
          }

          loading={
            tax.saving
          }

          onChange={
            tax.updateField
          }
        />

      </Drawer>


      {/* =================================================
          OWNER CONFIRMATION MODAL
      ================================================= */}

      <BaseModal
        open={
          tax.openActionModal
        }

        onClose={
          tax.closeActionModal
        }

        title={action === "delete" ? "Konfirmasi Hapus" : "Konfirmasi Aksi"}
        subtitle="Periksa kembali tindakan sebelum dilanjutkan."
        icon={<ShieldCheck size={20} />}
        size="sm"
        closeOnOverlay={!tax.saving}
        closeOnEsc={!tax.saving}
      >

        <div
          className="
            space-y-4
          "
        >

          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
            <p className="text-sm font-medium leading-6 text-[var(--fg)]">{confirmationMessage}</p>
          </div>

          {requiresOwnerPassword && <>
          <div
            className="
              rounded-2xl
              border
              border-[var(--warning)]/25
              bg-[var(--warning)]/10
              px-4
              py-3
            "
          >

            <p
              className="
                text-xs
                font-semibold
                text-[var(--warning)]
              "
            >
              Verifikasi diperlukan
            </p>

            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Masukkan password owner
              untuk melanjutkan aksi ini.
            </p>

          </div>


          <TextInput
            type="password"
            label="Password Owner"
            placeholder="********"
            value={
              tax.password
            }
            onChange={(value) =>
              tax.setPassword(
                String(value),
              )
            }
          />
          </>}


          <div
            className="
              flex
              justify-end
              gap-2
              border-t
              border-[var(--border-soft)]
              pt-4
            "
          >

            <ActionButton
              variant="outline"
              onClick={
                tax.closeActionModal
              }
              disabled={
                tax.saving
              }
            >
              Batal
            </ActionButton>


            <ActionButton
              onClick={
                handleConfirmAction
              }
              disabled={
                tax.saving ||
                (requiresOwnerPassword && !tax.password.trim())
              }
              variant={action === "delete" ? "destructive" : "primary"}
            >
              {tax.saving
                ? "Memproses..."
                : confirmationButtonLabel}
            </ActionButton>

          </div>

        </div>

      </BaseModal>

    </div>
  );
}
