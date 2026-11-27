//=================================================================================
// apps\web\shared\base-features\income-categories\components\IncomeCategoriesPage.tsx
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

import IncomeCategoryForm from "./IncomeCategoryForm";
import IncomeTypeForm from "./IncomeTypeForm";
import IncomeCategoryRow from "./IncomeCategoryRow";
import IncomeTypeRow from "./IncomeTypeRow";

import useIncomeCategories from "../hooks/useIncomeCategories";

import type {
  IncomeCategoriesMode,
} from "../types/income-categories.types";


/* =====================================================
   PROPS
===================================================== */

interface IncomeCategoriesPageProps {
  mode?: IncomeCategoriesMode;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function IncomeCategoriesPage({
  mode = "COMPANY",
}: IncomeCategoriesPageProps) {

  const router =
    useRouter();

  const income =
    useIncomeCategories({
      mode,
    });


  /* ===================================================
     MODE
  =================================================== */

  const isSystem =
    mode === "SYSTEM";

  const isCompany = mode === "COMPANY";

  const [blockedCategoryDelete, setBlockedCategoryDelete] = useState<{
    name: string;
    typeCount: number;
  } | null>(null);


  /* ===================================================
     CURRENT TYPE CATEGORY
  =================================================== */

  const typeCategory =
    income.typeForm.categoryId
      ? income.categories.find(
          (category) =>
            category.id ===
            income.typeForm.categoryId,
        ) ?? null
      : null;


  /* ===================================================
     ACTION ERROR HANDLER
  =================================================== */

  const handleConfirmAction =
    async () => {

      try {

        await income.confirmAction();

      } catch (error) {

        console.error(
          "INCOME ACTION FAILED",
          error,
        );

        alert(
          "Aksi gagal diproses.",
        );
      }
    };

  const handleUseDefaultData = async () => {
    if (!isCompany) return;
    try {
      await income.useDefaultData();
    } catch (error) {
      console.error("USE DEFAULT INCOME DATA FAILED", error);
      alert("Data default gagal digunakan.");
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
                Kelola Kategori Pemasukan
              </p>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Tambahkan kategori baru untuk
                mengatur transaksi kas masuk.
              </p>

            </div>

          </div>

        </div>


        {/* =================================================
            ACTION BUTTON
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

          {isCompany && !income.allDefaultsUsed && (
            <ActionButton
              variant="secondary"
              icon={Database}
              onClick={handleUseDefaultData}
              disabled={income.defaultLoading}
            >
              {income.defaultLoading ? "Memuat Default..." : "Gunakan Data Default"}
            </ActionButton>
          )}

          <ActionButton
            variant="primary"
            icon={Plus}
            onClick={
              income.openCreateCategory
            }
          >
            Tambah Kategori
          </ActionButton>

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
            ? "Master Kategori & Jenis Pemasukan"
            : "Kategori & Jenis Pemasukan"
        }
        subtitle={
          isSystem
            ? "Kelola master kategori dan jenis pemasukan sistem."
            : "Atur daftar kategori dan jenis pemasukan untuk transaksi kas masuk."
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

      {income.loading ? (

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

      ) : income.categories.length === 0 ? (

        /* =================================================
           EMPTY STATE
        ================================================= */

        <EmptyState
          title={
            isSystem
              ? "Belum ada master kategori pemasukan"
              : "Belum ada kategori pemasukan"
          }
          description={
            isSystem
              ? "Buat master kategori pertama untuk digunakan sebagai data pemasukan perusahaan."
              : "Tambahkan kategori sendiri atau gunakan data default sistem untuk memulai konfigurasi transaksi kas masuk."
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

          {income.categories.map(
            (
              category,
              index,
            ) => {

              const isOpen =
                income.openCategoryId ===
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

                  <IncomeCategoryRow
                    category={category}
                    index={index}
                    open={isOpen}
                    onToggleOpen={() =>
                      income.toggleCategoryOpen(
                        category.id,
                      )
                    }
                    onEdit={
                      income.openEditCategory
                    }
                    onToggle={(
                      item,
                    ) =>
                      income.toggleCategory(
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

                      income.deleteCategory(item.id);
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

                              <IncomeTypeRow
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
                                  income.openEditType(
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
                                  income.toggleType(
                                    item.id,
                                    !item.isActive,
                                  )
                                }
                                onDelete={(
                                  item,
                                ) =>
                                  income.deleteType(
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
                            pemasukan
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
                            income.openCreateType(
                              category.id,
                            )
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
      ================================================= */}

      {!income.loading &&
        categoryActionCard}


      {/* =================================================
          CATEGORY DRAWER
      ================================================= */}

      <IncomeCategoryForm
        open={
          income.openCategoryForm
        }
        category={
          income.selectedCategory
        }
        form={
          income.categoryForm
        }
        loading={
          income.saving
        }
        mode={
          mode
        }
        onChange={
          income.updateCategoryField
        }
        onSubmit={
          income.submitCategory
        }
        onClose={
          income.closeCategoryForm
        }
      />


      {/* =================================================
          TYPE DRAWER
      ================================================= */}

      <IncomeTypeForm
        open={
          income.openTypeForm
        }
        category={
          typeCategory
        }
        form={
          income.typeForm
        }
        loading={
          income.saving
        }
        mode={
          mode
        }
        onChange={
          income.updateTypeField
        }
        onSubmit={
          income.submitType
        }
        onClose={
          income.closeTypeForm
        }
      />


      {/* =================================================
          ACTION CONFIRMATION
      ================================================= */}

      <BaseModal
        open={
          income.openActionModal
        }
        onClose={
          income.closeActionModal
        }
        title="Konfirmasi Aksi"
      >

        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3">
            <p className="text-xs font-semibold text-[var(--warning)]">
              Konfirmasi perubahan
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              {income.actionTarget?.action === "delete"
                ? `Kategori atau jenis pemasukan ini akan dihapus. Tindakan ini tidak dapat dibatalkan.`
                : `Status kategori atau jenis pemasukan akan ${income.actionTarget?.nextStatus ? "diaktifkan" : "dinonaktifkan"}.`}
            </p>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              variant="outline"
              onClick={income.closeActionModal}
              disabled={income.saving}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant={income.actionTarget?.action === "delete" ? "destructive" : "primary"}
              onClick={handleConfirmAction}
              disabled={income.saving || !income.actionTarget}
            >
              {income.saving ? "Memproses..." : "Ya, lanjutkan"}
            </ActionButton>
          </div>
        </div>

      </BaseModal>

      <BaseModal
        open={blockedCategoryDelete !== null}
        onClose={() => setBlockedCategoryDelete(null)}
        title="Kategori belum dapat dihapus"
        subtitle="Hapus jenis pemasukan di dalam kategori ini terlebih dahulu."
        size="sm"
        role="alertdialog"
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning)]/10 px-4 py-3">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {blockedCategoryDelete?.name}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              Masih ada {blockedCategoryDelete?.typeCount ?? 0} jenis pemasukan yang terhubung. Hapus jenis tersebut satu per satu, lalu coba hapus kategori kembali.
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
