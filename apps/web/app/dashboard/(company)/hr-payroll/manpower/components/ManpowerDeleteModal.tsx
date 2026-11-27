//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\components\ManpowerDeleteModal.tsx
//=======================================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";


/* =====================================================
   PROPS
===================================================== */

interface Props {
  open: boolean;

  onClose: () => void;

  password: string;

  onPasswordChange: (
    value: string,
  ) => void;

  onConfirm: () => void;

  loading?: boolean;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ManpowerDeleteModal({
  open,
  onClose,
  password,
  onPasswordChange,
  onConfirm,
  loading = false,
}: Props) {

  return (
    <BaseModal
      open={open}
      onClose={() => {
        if (!loading) {
          onClose();
        }
      }}
      title="Konfirmasi Hapus Permanen"
    >

      <div
        className="
          space-y-5
        "
      >

        <div
          className="
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
            text-sm
            leading-5
            text-[var(--text-muted)]
          "
        >
          Data Manpower, lampiran, riwayat mutasi, dan approval terkait akan dihapus permanen. Akun pengguna, email, password, dan role BUYER · PUBLIC tetap dipertahankan; seluruh akses Company dicabut. Masukkan password{" "}
          <strong
            className="
              text-[var(--fg)]
            "
          >
            owner
          </strong>{" "}
          untuk menghapus data karyawan.
        </div>



        <TextInput
          type="password"
          label="Password Owner"
          placeholder="********"
          value={password}
          onChange={(value) =>
            onPasswordChange(
              String(value),
            )
          }
          disabled={loading}
        />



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
            disabled={loading}
            onClick={onClose}
          >
            Batal
          </ActionButton>


          <ActionButton
            variant="danger"
            disabled={
              loading ||
              !password.trim()
            }
            onClick={onConfirm}
          >
            {loading
              ? "Menghapus..."
              : "Hapus Permanen"}
          </ActionButton>

        </div>

      </div>

    </BaseModal>
  );
}
