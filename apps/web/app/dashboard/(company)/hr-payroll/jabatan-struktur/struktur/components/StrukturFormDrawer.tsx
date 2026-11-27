//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\struktur\components\StrukturFormDrawer.tsx
//==============================================================================

"use client";

import { useEffect, useState } from "react";
import { Briefcase, RotateCcw, Save } from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  Posisi,
  StrukturFormData,
} from "../types";

//==============================================================================
// TYPES
//==============================================================================

type Props = {
  open: boolean;

  editing?: Posisi | null;

  /**
   * Placement sudah ditentukan
   * dari card yang dipilih.
   */
  placementId: string;

  placementName: string;

  jabatanOptions: {
    value: string;
    label: string;
  }[];

  loading?: boolean;

  onClose: () => void;

  onSubmit: (
    data: StrukturFormData,
  ) => Promise<void>;
};

//==============================================================================
// EMPTY FORM
//==============================================================================

const EMPTY_FORM = {
  jabatan_id: "",
};

//==============================================================================
// COMPONENT
//==============================================================================

export default function StrukturFormDrawer({
  open,
  editing = null,
  placementId,
  placementName,
  jabatanOptions,
  loading = false,
  onClose,
  onSubmit,
}: Props) {
  const [jabatanId, setJabatanId] =
    useState("");
  const [validationError, setValidationError] = useState("");

  //==========================================================================
  // INITIAL FORM
  //==========================================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    if (editing) {
      setJabatanId(
        editing.jabatan?.id || "",
      );

      return;
    }

    setJabatanId(
      EMPTY_FORM.jabatan_id,
    );
  }, [open, editing]);

  //==========================================================================
  // CLOSE
  //==========================================================================

  const handleClose = () => {
    if (loading) {
      return;
    }

    setJabatanId("");
    onClose();
  };

  //==========================================================================
  // SUBMIT
  //==========================================================================

	const handleSubmit = async () => {
		if (!placementId) {
			setValidationError("Penempatan tidak ditemukan.");
			return;
		}

		if (!jabatanId) {
			setValidationError("Pilih jabatan.");
			return;
		}
		setValidationError("");

		await onSubmit({
			placement_id: placementId,
			jabatan_id: jabatanId,
		});
	};

  const isEdit = Boolean(editing);

  //==========================================================================
  // RENDER
  //==========================================================================

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      size="md"
      title={
        isEdit
          ? "Edit Posisi Struktur"
          : "Tambah Posisi Struktur"
      }
      description={
        isEdit
          ? "Perbarui jabatan pada penempatan ini."
          : "Pilih jabatan yang akan ditempatkan pada penempatan ini."
      }
      footer={
        <div className="flex w-full gap-3">
          <ActionButton
            variant="secondary"
            icon={RotateCcw}
            onClick={handleClose}
            disabled={loading}
            className="flex-1 justify-center"
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            icon={Save}
            onClick={handleSubmit}
            disabled={
              loading ||
              !placementId ||
              !jabatanId
            }
            className="flex-1 justify-center"
          >
            {loading
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Posisi"}
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-6">

        {/* =====================================================
            PLACEMENT INFO
        ===================================================== */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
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
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Briefcase size={18} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[11px]
                font-semibold
                uppercase
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Penempatan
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
                mt-1
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Jabatan akan dialokasikan ke
              penempatan ini.
            </p>
          </div>
        </div>

        {/* =====================================================
            JABATAN
        ===================================================== */}

        <SearchableSelect
          label="Jabatan"
          value={jabatanId}
          onChange={(value) =>
            setJabatanId(
              String(value),
            )
          }
          options={jabatanOptions}
          placeholder="Pilih Jabatan"
        />
        {validationError && (
          <p className="mt-1 text-xs font-medium text-[var(--danger)]" role="alert">
            {validationError}
          </p>
        )}

      </div>
    </Drawer>
  );
}
