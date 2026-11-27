//=================================================================================
// apps\web\shared\base-features\expense-categories\components\ExpenseCategoriesPage.tsx
//=================================================================================

"use client";

import {
  ArrowLeft,
  ChartNoAxesGanttIcon,
  Layers3,
  Plus,
  Database,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import BaseModal from "@/components/modals/BaseModal";

import ExpenseCategoryForm from "./ExpenseCategoryForm";
import ExpenseTypeForm from "./ExpenseTypeForm";
import ExpenseCategoryRow from "./ExpenseCategoryRow";
import ExpenseTypeRow from "./ExpenseTypeRow";

import useExpenseCategories from "../hooks/useExpenseCategories";

import type {
  ExpenseCategoriesMode,
} from "../types/expense-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface ExpenseCategoriesPageProps {
  mode?: ExpenseCategoriesMode;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseCategoriesPage({
  mode = "COMPANY",
}: ExpenseCategoriesPageProps) {

  const router =
    useRouter();

  const expense =
    useExpenseCategories({
      mode,
    });


  /* ===================================================
     MODE
  =================================================== */

  const isSystem =
    mode === "SYSTEM";

  const isCompany =
    mode === "COMPANY";

  const [blockedCategoryDelete, setBlockedCategoryDelete] = useState<{
    name: string;
    typeCount: number;
  } | null>(null);


  /* ===================================================
     CURRENT TYPE CATEGORY
  =================================================== */

  const typeCategory =
    expense.typeForm.categoryId
      ? expense.categories.find(
          (category) =>
            category.id ===
            expense.typeForm.categoryId,
        ) ?? null
      : null;


  /* ===================================================
     ACTION ERROR HANDLER
  =================================================== */

  const handleConfirmAction =
    async () => {

      try {

        await expense.confirmAction();

      } catch (error) {

        console.error(
          "EXPENSE ACTION FAILED",
          error,
        );

        alert(
          "Aksi gagal diproses.",
        );
      }
    };


  /* ===================================================
     USE DEFAULT DATA
  =================================================== */

  const handleUseDefaultData =
    async () => {

      if (!isCompany) {
        return;
      }

      try {

        await expense.useDefaultData();

      } catch (error) {

        console.error(
          "USE DEFAULT EXPENSE DATA FAILED",
          error,
        );

        alert(
          "Data default gagal digunakan.",
        );
      }
    };


  /* ===================================================
     CATEGORY ACTION CARD
  =================================================== */

  const categoryActionCard = (

    <GlassCard
      className="
        relative
        overflow-hidden
        border-[var(--border-soft)]
        p-4
      "
    >

      {/* =================================================
          DECORATION
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-10
          -top-10
          h-28
          w-28
          rounded-full
          bg-[var(--primary)]
          opacity-[0.06]
          blur-3xl
        "
      />


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          flex
          flex-col
          gap-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        {/* =================================================
            INFORMATION
        ================================================= */}

        <div
          className="
            min-w-0
          "
        >

          <div
            className="
              flex
              items-center
              gap-2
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
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <Layers3
                size={17}
              />
            </div>

            <div
              className="
                min-w-0
              "
            >

              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Kelola Kategori Pengeluaran
              </p>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Tambahkan kategori baru atau gunakan
                data default sistem yang tersedia.
              </p>

            </div>

          </div>

        </div>


        {/* =================================================
            ACTION BUTTONS
        ================================================= */}

        <div
          className="
            flex
            shrink-0
            flex-wrap
            justify-end
            gap-2
          "
        >

          {/* =============================================
              ADD CATEGORY
          ============================================= */}

          <ActionButton
            variant="primary"
            icon={Plus}
            onClick={
              expense.openCreateCategory
            }
          >
            Tambah Kategori
          </ActionButton>


          {/* =============================================
              USE DEFAULT
              COMPANY ONLY
          ============================================= */}

          {isCompany &&
            !expense.allDefaultsUsed && (

              <ActionButton
                variant="secondary"
                icon={Database}
                onClick={
                  handleUseDefaultData
                }
                disabled={
                  expense.defaultLoading
                }
              >
                {expense.defaultLoading
                  ? "Memuat Default..."
                  : "Gunakan Data Default"}
              </ActionButton>

            )}

        </div>

      </div>

    </GlassCard>

  );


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
          HEADER
      ================================================= */}

      <PageHeader
        title={
          isSystem
            ? "Master Kategori & Jenis Pengeluaran"
            : "Kategori & Jenis Pengeluaran"
        }
        subtitle={
          isSystem
            ? "Kelola master kategori dan jenis pengeluaran sistem."
            : "Atur daftar kategori dan jenis pengeluaran untuk transaksi kas keluar."
        }
        icon={
          <ChartNoAxesGanttIcon
            size={24}
          />
        }
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />


      {/* =================================================
          CATEGORY CONTENT
      ================================================= */}

      {expense.loading ? (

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
            Memuat kategori...
          </span>

        </GlassCard>

      ) : expense.categories.length === 0 ? (

        /* =================================================
           EMPTY STATE
        ================================================= */

        <EmptyState
          title={
            isSystem
              ? "Belum ada master kategori pengeluaran"
              : "Belum ada kategori pengeluaran"
          }
          description={
            isSystem
              ? "Buat master kategori pertama untuk digunakan sebagai data default perusahaan."
              : "Tambahkan kategori sendiri atau gunakan data default sistem untuk memulai konfigurasi."
          }
          icon={
            <Layers3
              className="
                h-12
                w-12
                animate-pulse
                text-[var(--brand-primary)]
              "
              strokeWidth={1.5}
              aria-hidden="true"
            />
          }
        />

      ) : (

        /* =================================================
           CATEGORY DATA
        ================================================= */

        <div
          className="
            space-y-4
          "
        >

          {expense.categories.map(
            (
              category,
              index,
            ) => {

              const isOpen =
                expense.openCategoryId ===
                category.id;

              return (
                <GlassCard
                  key={
                    category.id
                  }
                  className="
                    overflow-hidden
                    p-0
                  "
                >

                  {/* =======================================
                      CATEGORY
                  ======================================= */}

                  <ExpenseCategoryRow
                    category={category}
                    index={index}
                    open={isOpen}
                    onToggleOpen={() =>
                      expense.toggleCategoryOpen(
                        category.id,
                      )
                    }
                    onEdit={
                      expense.openEditCategory
                    }
                    onToggle={(
                      item,
                    ) =>
                      expense.toggleCategory(
                        item.id,
                        !item.isActive,
                      )
                    }
                    onDelete={(
                      item,
                    ) => {
                      if (item.types.length > 0) {
                        setBlockedCategoryDelete({
                          name: item.name,
                          typeCount: item.types.length,
                        });
                        return;
                      }

                      expense.deleteCategory(item.id);
                    }
                    }
                  />


                  {/* =======================================
                      TYPE LIST
                  ======================================= */}

                  {isOpen && (

                    <div
                      className="
                        border-t
                        border-[var(--border-soft)]
                        bg-[var(--surface-soft)]/50
                      "
                    >

                      {category.types.length > 0 ? (

                        <div
                          className="
                            divide-y
                            divide-[var(--border-soft)]
                            px-3
                            sm:px-4
                          "
                        >

                          {category.types.map(
                            (
                              type,
                              typeIndex,
                            ) => (

                              <ExpenseTypeRow
                                key={
                                  type.id
                                }
                                type={
                                  type
                                }
                                index={
                                  typeIndex
                                }
                                onEdit={(
                                  item,
                                ) =>
                                  expense.openEditType(
                                    category.id,
                                    item.id,
                                    item.name,
                                    item.description ??
                                      "",
                                  )
                                }
                                onToggle={(
                                  item,
                                ) =>
                                  expense.toggleType(
                                    item.id,
                                    !item.isActive,
                                  )
                                }
                                onDelete={(
                                  item,
                                ) =>
                                  expense.deleteType(
                                    item.id,
                                  )
                                }
                              />

                            ),
                          )}

                        </div>

                      ) : (

                        <div
                          className="
                            px-4
                            py-6
                            text-center
                          "
                        >

                          <Layers3
                            size={20}
                            className="
                              mx-auto
                              text-[var(--text-soft)]
                            "
                          />

                          <p
                            className="
                              mt-2
                              text-xs
                              font-medium
                              text-[var(--fg)]
                            "
                          >
                            Belum ada jenis
                            pengeluaran
                          </p>

                          <p
                            className="
                              mt-1
                              text-[10px]
                              text-[var(--text-soft)]
                            "
                          >
                            Tambahkan jenis
                            untuk kategori ini.
                          </p>

                        </div>

                      )}
                      {/* =================================================
                          ADD TYPE ACTION
                          HANYA TAMPIL SAAT CARD TERBUKA
                      ================================================= */}

                      <div
                        className="
                          flex
                          justify-end
                          border-t
                          border-[var(--border-soft)]
                          px-4
                          py-3
                          sm:px-5
                        "
                      >
                        <ActionButton
                          variant="secondary"
                          icon={Plus}
                          onClick={() =>
                            expense.openCreateType(category.id)
                          }
                        >
                          Tambah Jenis
                        </ActionButton>
                      </div>
                    </div>

                  )}

                </GlassCard>
              );
            },
          )}

        </div>

      )}


      {/* =================================================
          CATEGORY ACTION CARD
          
          SELALU DITAMPILKAN SETELAH AREA KATEGORI.
          
          Jadi:
          - kategori kosong     -> tetap muncul
          - kategori ada        -> tetap muncul
          - type habis          -> tetap muncul
          - default habis       -> hanya tombol tambah
      ================================================= */}

      {!expense.loading &&
        categoryActionCard}


      {/* =================================================
          CATEGORY DRAWER
      ================================================= */}

      <ExpenseCategoryForm
        open={
          expense.openCategoryForm
        }
        category={
          expense.selectedCategory
        }
        form={
          expense.categoryForm
        }
        loading={
          expense.saving
        }
        mode={
          mode
        }
        onChange={
          expense.updateCategoryField
        }
        onSubmit={
          expense.submitCategory
        }
        onClose={
          expense.closeCategoryForm
        }
      />


      {/* =================================================
          TYPE DRAWER
      ================================================= */}

      <ExpenseTypeForm
        open={
          expense.openTypeForm
        }
        category={
          typeCategory
        }
        form={
          expense.typeForm
        }
        loading={
          expense.saving
        }
        mode={
          mode
        }
        onChange={
          expense.updateTypeField
        }
        onSubmit={
          expense.submitType
        }
        onClose={
          expense.closeTypeForm
        }
      />


      {/* =================================================
          ACTION CONFIRMATION
      ================================================= */}

      <BaseModal
        open={
          expense.openActionModal
        }
        onClose={
          expense.closeActionModal
        }
        title="Konfirmasi Aksi"
      >

        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3">
            <p className="text-xs font-semibold text-[var(--warning)]">
              Konfirmasi perubahan
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              {expense.actionTarget?.action === "delete"
                ? "Kategori atau jenis pengeluaran ini akan dihapus. Tindakan ini tidak dapat dibatalkan."
                : `Status kategori atau jenis pengeluaran akan ${expense.actionTarget?.nextStatus ? "diaktifkan" : "dinonaktifkan"}.`}
            </p>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              variant="outline"
              onClick={expense.closeActionModal}
              disabled={expense.saving}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant={expense.actionTarget?.action === "delete" ? "destructive" : "primary"}
              onClick={handleConfirmAction}
              disabled={expense.saving || !expense.actionTarget}
            >
              {expense.saving ? "Memproses..." : "Ya, lanjutkan"}
            </ActionButton>
          </div>
        </div>

      </BaseModal>

      <BaseModal
        open={blockedCategoryDelete !== null}
        onClose={() => setBlockedCategoryDelete(null)}
        title="Kategori belum dapat dihapus"
        subtitle="Hapus jenis pengeluaran di dalam kategori ini terlebih dahulu."
        size="sm"
        role="alertdialog"
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {blockedCategoryDelete?.name}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              Masih ada {blockedCategoryDelete?.typeCount ?? 0} jenis pengeluaran yang terhubung. Hapus jenis tersebut satu per satu, lalu coba hapus kategori kembali.
            </p>
          </div>
          <div className="flex justify-end border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              variant="primary"
              onClick={() => setBlockedCategoryDelete(null)}
            >
              Mengerti
            </ActionButton>
          </div>
        </div>
      </BaseModal>

    </div>
  );
}

