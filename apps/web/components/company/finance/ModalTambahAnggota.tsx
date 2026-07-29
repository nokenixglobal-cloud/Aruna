//====================================================================
// D:\aruna\apps\web\components\finance\anggota\ModalTambahAnggota.tsx
//====================================================================

"use client";

import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function ModalTambahAnggota({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit?: () => void;
}) {
  return (
    <BaseModal open={open} onClose={onClose} title="Tambah Anggota">
      <div className="max-h-[70vh] overflow-y-auto pr-2">
        <div className="space-y-4">

          <TextInput label="Nama Lengkap" placeholder="Nama sesuai KTP" />
          <TextInput label="NIK" placeholder="16 digit NIK" />
          <TextInput label="Tempat Lahir" />
          <TextInput label="Tanggal Lahir" type="date" />
          <TextAreaInput label="Alamat" />
          <TextAreaInput label="Desa/Kelurahan" />
          <TextAreaInput label="Kec./Dist" />
          <TextAreaInput label="Kab/Kota" />
          <TextAreaInput label="Provinsi" />
          <TextInput label="No. HP" placeholder="08xxxxxxxxxx" />

          <div className="pt-4 flex justify-end gap-2 sticky bottom-0 bg-white">
            <ActionButton
              label="Batal"
              variant="secondary"
              onClick={onClose}
            />
            <ActionButton
              label="Simpan Anggota"
              onClick={() => {
                onSubmit?.();
                onClose();
              }}
            />
          </div>

        </div>
      </div>
    </BaseModal>
  );
}
