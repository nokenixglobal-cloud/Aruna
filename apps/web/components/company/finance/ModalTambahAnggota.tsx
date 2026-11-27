//===========================================================
// apps/web/components/company/finance/ModalTambahAnggota.tsx
//===========================================================

"use client";

import {
  UserPlus,
  ShieldCheck,
} from "lucide-react";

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
    <BaseModal
      open={open}
      onClose={onClose}
      title="Tambah Anggota"
    >
      <div
        className="
          max-h-[70vh]
          overflow-y-auto
          pr-2
          scrollbar-thin
        "
      >

        <div className="space-y-6">

          {/* =================================================
              HEADER INFO
          ================================================= */}

          <div
            className="
              relative
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >

            <div
              className="
                pointer-events-none
                absolute
                -right-8
                -top-8
                h-24
                w-24
                rounded-full
                opacity-10
                blur-2xl
              "
              style={{
                background:
                  "var(--brand-primary)",
              }}
            />

            <div
              className="
                relative
                flex
                items-start
                gap-3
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
                <UserPlus size={18} />
              </div>

              <div>

                <p
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Data Anggota
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Lengkapi identitas anggota dengan
                  data yang sesuai dokumen resmi.
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              IDENTITAS
          ================================================= */}

          <section className="space-y-4">

            <div
              className="
                flex
                items-center
                gap-2
              "
            >

              <div
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[var(--brand-primary)]
                "
              />

              <h3
                className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Identitas Pribadi
              </h3>

            </div>

            <div className="space-y-4">

              <TextInput
                label="Nama Lengkap"
                placeholder="Nama sesuai KTP"
              />

              <TextInput
                label="NIK"
                placeholder="16 digit NIK"
              />

              <div
                className="
                  grid
                  grid-cols-1
                  gap-4
                  sm:grid-cols-2
                "
              >

                <TextInput
                  label="Tempat Lahir"
                />

                <TextInput
                  label="Tanggal Lahir"
                  type="date"
                />

              </div>

            </div>

          </section>


          {/* =================================================
              ALAMAT
          ================================================= */}

          <section className="space-y-4">

            <div
              className="
                flex
                items-center
                gap-2
              "
            >

              <div
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[var(--brand-primary)]
                "
              />

              <h3
                className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Alamat
              </h3>

            </div>

            <div className="space-y-4">

              <TextAreaInput
                label="Alamat"
              />

              <div
                className="
                  grid
                  grid-cols-1
                  gap-4
                  sm:grid-cols-2
                "
              >

                <TextAreaInput
                  label="Desa/Kelurahan"
                />

                <TextAreaInput
                  label="Kec./Dist"
                />

                <TextAreaInput
                  label="Kab/Kota"
                />

                <TextAreaInput
                  label="Provinsi"
                />

              </div>

            </div>

          </section>


          {/* =================================================
              KONTAK
          ================================================= */}

          <section className="space-y-4">

            <div
              className="
                flex
                items-center
                gap-2
              "
            >

              <div
                className="
                  h-1.5
                  w-1.5
                  rounded-full
                  bg-[var(--brand-primary)]
                "
              />

              <h3
                className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Kontak
              </h3>

            </div>

            <TextInput
              label="No. HP"
              placeholder="08xxxxxxxxxx"
            />

          </section>


          {/* =================================================
              SECURITY INFO
          ================================================= */}

          <div
            className="
              flex
              items-start
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-4
              py-3
            "
          >

            <ShieldCheck
              size={17}
              className="
                mt-0.5
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <p
              className="
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              Pastikan data anggota sudah benar sebelum
              disimpan. Data akan digunakan sebagai bagian
              dari informasi administrasi perusahaan.
            </p>

          </div>


          {/* =================================================
              ACTION BAR
          ================================================= */}

          <div
            className="
              sticky
              bottom-0
              -mx-1
              flex
              justify-end
              gap-2
              border-t
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-1
              pb-1
              pt-4
            "
          >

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