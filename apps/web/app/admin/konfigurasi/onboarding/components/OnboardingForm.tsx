//======================================================
// apps\web\app\admin\konfigurasi\onboarding\components\OnboardingForm.tsx
//======================================================

"use client";

import {
  useId,
  useMemo,
  useState,
} from "react";

import {
  Check,
  X,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import ActionButton from "@/components/ui/buttons/ActionButton";

import type {
  OnboardingFormProps,
} from "../types/onboarding.types";

export default function OnboardingForm({
  companyTypeKode,
  menus,
  onClose,
}: OnboardingFormProps) {
  const descriptionId = useId();
  const orderId = useId();
  const [saveError, setSaveError] = useState(false);

  const [
    parentId,
    setParentId,
  ] = useState("");

  const [
    menuId,
    setMenuId,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    orderNumber,
    setOrderNumber,
  ] = useState(1);


  /* =====================================================
     CURRENT CONFIG
  ===================================================== */

  const currentConfig =
    useMemo(
      () =>
        menus.configs.find(
          (config) =>
            config.company_type_kode ===
            companyTypeKode,
        ),

      [
        menus.configs,
        companyTypeKode,
      ],
    );


  /* =====================================================
     USED CHILD MENU
     
     Hanya child yang sudah dipilih
     yang dihilangkan dari dropdown.
  ===================================================== */

  const usedMenuIds =
    useMemo(
      () =>
        new Set(
          currentConfig?.steps.map(
            (step) =>
              step.menu_id,
          ) ?? [],
        ),

      [
        currentConfig,
      ],
    );


  /* =====================================================
     USED MENU LEVEL
     
     Jika satu child dari Menu Level
     sudah digunakan, Menu Level tersebut
     tidak boleh digunakan lagi untuk
     step berikutnya.
  ===================================================== */

  const usedParentIds =
    useMemo(() => {

      const result =
        new Set<string>();

      currentConfig?.steps.forEach(
        (step) => {

          const menu =
            menus.masterMenus.find(
              (item) =>
                item.id ===
                step.menu_id,
            );

          if (
            menu?.parent_id
          ) {

            result.add(
              menu.parent_id,
            );

          }

        },
      );

      return result;

    }, [
      currentConfig,
      menus.masterMenus,
    ]);


  /* =====================================================
     MENU LEVEL
     
     Menu Level tetap berasal dari
     master menu.
     
     Yang sudah digunakan pada Company
     Type ini tidak ditampilkan untuk
     penambahan step baru.
  ===================================================== */

  const levelOptions =
    useMemo(
      () =>
        menus
          .getLevelMenus()
          .filter(
            (menu) =>
              !usedParentIds.has(
                menu.id,
              ),
          )
          .map(
            (menu) => ({

              value:
                menu.id,

              label:
                `${menu.label} • ${menu.key}`,

            }),
          ),

      [
        menus,
        usedParentIds,
      ],
    );


  /* =====================================================
     CHILD MENU
  ===================================================== */

  const childOptions =
    useMemo(
      () =>
        parentId
          ? menus
              .getChildMenus(
                parentId,
              )
              .filter(
                (menu) =>
                  !usedMenuIds.has(
                    menu.id,
                  ),
              )
              .map(
                (menu) => ({

                  value:
                    menu.id,

                  label:
                    `${menu.label} • ${menu.key}`,

                }),
              )
          : [],

      [
        menus,
        parentId,
        usedMenuIds,
      ],
    );


  /* =====================================================
     PARENT CHANGE
  ===================================================== */

  const handleParentChange =
    (
      value: string | number,
    ) => {

      setParentId(
        String(value),
      );

      setMenuId("");

    };


  /* =====================================================
     SAVE
  ===================================================== */

  const handleSave =
    async () => {

      if (
        !companyTypeKode ||
        !parentId ||
        !menuId ||
        menus.saving
      ) {

        return;

      }

      setSaveError(false);

      try {
        await menus.addStep(companyTypeKode, parentId, menuId, description, Number(orderNumber) || 0);
        onClose();
      } catch {
        setSaveError(true);
      }

    };


  return (

    <Drawer
      open
      size="md"
      title="Tambah Step Onboarding"
      description={`Atur menu dan urutan langkah untuk ${currentConfig?.company_type_nama ?? companyTypeKode}.`}
      onClose={onClose}
      showClose={!menus.saving}
      closeOnEscape={!menus.saving}
      closeOnOverlayClick={!menus.saving}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth disabled={menus.saving} onClick={onClose}>
            Batal
          </ActionButton>
          <ActionButton
            icon={Check}
            fullWidth
            loading={menus.saving}
            disabled={!companyTypeKode || !parentId || !menuId || menus.saving}
            onClick={() => void handleSave()}
          >
            Simpan
          </ActionButton>
        </div>
      }
    >
      <div className="grid gap-4">

        {/* =================================================
            MENU LEVEL
        ================================================= */}

        <SearchableSelect

          label="Menu Level"

          placeholder={
            levelOptions.length > 0
              ? "Pilih Menu Level"
              : "Tidak ada Menu Level tersedia"
          }

          searchPlaceholder="Cari menu..."

          emptyMessage="
            Menu level tidak ditemukan
          "

          value={
            parentId
          }

          onChange={
            handleParentChange
          }
          disabled={menus.saving}

          options={
            levelOptions
          }

        />


        {/* =================================================
            CHILD MENU
        ================================================= */}

        <SearchableSelect

          label="Child Menu"

          placeholder={
            !parentId
              ? "Pilih Menu Level dulu"
              : childOptions.length > 0
                ? "Pilih Child Menu"
                : "Semua Child sudah digunakan"
          }

          searchPlaceholder="Cari child menu..."

          emptyMessage="
            Child menu tidak ditemukan
          "

          value={
            menuId
          }

          disabled={
            !parentId ||
            menus.saving ||
            childOptions.length === 0
          }

          onChange={(value) =>
            setMenuId(
              String(value),
            )
          }

          options={
            childOptions
          }

        />


        {/* =================================================
            KETERANGAN
        ================================================= */}

        <div>

          <label
            htmlFor={descriptionId}
            className="
              mb-1.5
              block
              text-sm
              font-medium
              text-[var(--fg)]
            "
          >
            Keterangan
          </label>

          <input
            id={descriptionId}
            disabled={menus.saving}
            type="text"
            value={
              description
            }

            onChange={(event) =>
              setDescription(
                event.target.value,
              )
            }

            placeholder="
              Contoh: Lengkapi data perusahaan
            "

            className="
              h-10
              w-full
              rounded-lg
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-3
              text-sm
              text-[var(--fg)]
              outline-none
              transition
              focus:border-[var(--primary)]
              focus:ring-2
              focus:ring-[var(--primary)]/20
            "
          />

        </div>


        {/* =================================================
            ORDER NUMBER
        ================================================= */}

        <div>

          <label
            htmlFor={orderId}
            className="
              mb-1.5
              block
              text-sm
              font-medium
              text-[var(--fg)]
            "
          >
            Urutan Langkah
          </label>

          <input
            id={orderId}
            disabled={menus.saving}
            type="number"
            min={0}
            value={
              orderNumber
            }

            onChange={(event) =>
              setOrderNumber(
                Number(
                  event.target.value,
                ) || 0,
              )
            }

            className="
              h-10
              w-full
              rounded-lg
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-3
              text-sm
              text-[var(--fg)]
              outline-none
              transition
              focus:border-[var(--primary)]
              focus:ring-2
              focus:ring-[var(--primary)]/20
            "
          />

        </div>

      </div>


      {saveError && (
        <p role="alert" className="mt-3 text-xs text-[var(--danger)]">
          Langkah onboarding gagal disimpan. Silakan coba lagi.
        </p>
      )}
    </Drawer>

  );

}