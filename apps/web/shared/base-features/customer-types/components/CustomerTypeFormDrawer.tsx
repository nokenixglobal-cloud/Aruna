//================================================================
// apps\web\shared\base-features\customer-types\components\CustomerTypeFormDrawer.tsx
//================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  CreditCard,
  FileText,
  Hash,
  Percent,
  Plus,
  Tag,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  CustomerType,
  CustomerTypeFormValues,
  CustomerTypeMode,
} from "../types/customerType.types";


/* =====================================================
   TYPES
===================================================== */

interface Unit {
  id: string;

  nama_unit?: string | null;

  kode_unit?: string | null;
}


interface CustomerTypeFormDrawerProps {
  open: boolean;

  onClose: () => void;

  onSubmit: (
    values: CustomerTypeFormValues,
  ) => Promise<void> | void;

  initialValue?: CustomerType | null;

  units?: Unit[];

  /*
   * COMPANY:
   *   Customer Type dimiliki Company.
   *
   * TENANT:
   *   Customer Type dimiliki Tenant.
   */
  mode?: CustomerTypeMode;

  /*
   * COMPANY CREATE:
   *   Optional unit UUID.
   *
   * COMPANY EDIT:
   *   Mengikuti initialValue.
   *
   * TENANT:
   *   Selalu null.
   */
  unitUuid?: string | null;

  submitting?: boolean;
}


/* =====================================================
   EMPTY FORM
===================================================== */

const EMPTY_FORM:
  CustomerTypeFormValues = {
  unit_uuid: null,

  name: "",

  code: "",

  description: "",

  default_discount: 0,

  credit_limit: 0,

  payment_term: 0,

  is_active: true,
};


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerTypeFormDrawer({
  open,

  onClose,

  onSubmit,

  initialValue = null,

  units = [],

  mode = "COMPANY",

  unitUuid = null,

  submitting = false,
}: CustomerTypeFormDrawerProps) {
  const [form, setForm] =
    useState<CustomerTypeFormValues>(
      EMPTY_FORM,
    );


  /* ===================================================
     MODE
  =================================================== */

  const isEdit =
    Boolean(initialValue);

  const isCompany =
    mode === "COMPANY";

  const isTenant =
    mode === "TENANT";


  /* ===================================================
     EFFECTIVE UNIT UUID
  =================================================== */

  /*
   * COMPANY:
   *
   * Edit:
   *   unit_uuid berasal dari Customer Type existing.
   *
   * Create:
   *   unitUuid berasal dari parent.
   *
   * TENANT:
   *   selalu null.
   */

  const effectiveUnitUuid =
    isTenant
      ? null
      : isEdit
        ? (
            initialValue?.unit_uuid ??
            initialValue?.unit?.id ??
            null
          )
        : (
            unitUuid ??
            null
          );


  /* ===================================================
     SELECTED UNIT
  =================================================== */

  const selectedUnit = useMemo(
    () =>
      effectiveUnitUuid
        ? (
            units.find(
              (unit) =>
                unit.id ===
                effectiveUnitUuid,
            ) ?? null
          )
        : null,
    [
      units,
      effectiveUnitUuid,
    ],
  );


  /* ===================================================
     LOAD FORM
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }


    /* ================================================
       EDIT
    ================================================ */

    if (initialValue) {
      setForm({
        unit_uuid:
          isTenant
            ? null
            : (
                initialValue.unit_uuid ??
                initialValue.unit?.id ??
                null
              ),

        name:
          initialValue.name ||
          "",

        code:
          initialValue.code ||
          "",

        description:
          initialValue.description ||
          "",

        default_discount:
          Number(
            initialValue.default_discount ??
              0,
          ),

        credit_limit:
          Number(
            initialValue.credit_limit ??
              0,
          ),

        payment_term:
          Number(
            initialValue.payment_term ??
              0,
          ),

        is_active:
          initialValue.is_active !==
          false,
      });

      return;
    }


    /* ================================================
       CREATE
    ================================================ */

    setForm({
      ...EMPTY_FORM,

      unit_uuid:
        isTenant
          ? null
          : effectiveUnitUuid,
    });
  }, [
    open,
    initialValue,
    effectiveUnitUuid,
    isTenant,
  ]);


  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const update = <
    K extends keyof CustomerTypeFormValues,
  >(
    key: K,

    value: CustomerTypeFormValues[K],
  ) => {
    setForm(
      (current) => ({
        ...current,

        [key]: value,
      }),
    );
  };


  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit = async () => {
    const name =
      form.name.trim();

    /*
     * COMPANY:
     *   unit_uuid optional.
     *
     * TENANT:
     *   unit_uuid selalu null.
     */
    const ownershipUnitUuid =
      isCompany
        ? (
            form.unit_uuid?.trim() ||
            null
          )
        : null;


    /* ================================================
       VALIDATION
    ================================================ */

    if (!name) {
      return;
    }


    /* ================================================
       PAYLOAD
    ================================================ */

    const payload:
      CustomerTypeFormValues = {
      ...form,

      unit_uuid:
        ownershipUnitUuid,

      name,

      code:
        form.code
          .trim()
          .toUpperCase(),

      description:
        form.description.trim(),

      default_discount:
        Math.max(
          0,
          Number(
            form.default_discount,
          ) || 0,
        ),

      credit_limit:
        Math.max(
          0,
          Number(
            form.credit_limit,
          ) || 0,
        ),

      payment_term:
        Math.max(
          0,
          Number(
            form.payment_term,
          ) || 0,
        ),

      is_active:
        form.is_active,
    };


    await onSubmit(
      payload,
    );
  };


  /* ===================================================
     DESCRIPTION
  =================================================== */

  const drawerDescription =
    isEdit
      ? "Perbarui Customer Type dan ketentuan komersialnya."
      : isTenant
        ? "Buat Customer Type untuk tenant."
        : "Buat Customer Type untuk perusahaan.";


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        isEdit
          ? "Edit Customer Type"
          : "Tambah Customer Type"
      }
      description={
        drawerDescription
      }
      size="md"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <div
          className="
            flex
            gap-2
          "
        >

          {/* BATAL */}

          <ActionButton
            variant="outline"
            className="
              flex-1
              justify-center
            "
            onClick={onClose}
            disabled={submitting}
          >
            Batal
          </ActionButton>


          {/* SAVE */}

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={submitting}
            disabled={
              submitting ||
              !form.name.trim()
            }
            onClick={
              handleSubmit
            }
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Update Customer Type"
                : "Simpan Customer Type"}
          </ActionButton>

        </div>
      }
    >

      <div
        className="
          space-y-5
        "
      >

        {/* =================================================
            COMPANY UNIT OWNERSHIP
        ================================================= */}

        {isCompany && (
          <section
            className="
              rounded-2xl
              border
              border-[var(--primary)]/20
              bg-[var(--brand-primary-soft)]
              p-4
              sm:p-5
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >

              {/* ICON */}

              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--surface)]
                  text-[var(--primary)]
                "
              >
                <Tag size={16} />
              </div>


              {/* UNIT INFO */}

              <div
                className="
                  min-w-0
                  flex-1
                "
              >
                <h3
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Scope Customer Type
                </h3>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-semibold
                    text-[var(--primary)]
                  "
                >
                  {selectedUnit
                    ? (
                        selectedUnit.nama_unit ||
                        selectedUnit.kode_unit ||
                        "Unit Usaha"
                      )
                    : "Global Perusahaan"}
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-[var(--text-muted)]
                  "
                >
                  {selectedUnit
                    ? "Customer Type khusus untuk unit usaha ini."
                    : "Customer Type dapat digunakan oleh seluruh unit perusahaan."}
                </p>
              </div>
            </div>
          </section>
        )}


        {/* =================================================
            TENANT OWNERSHIP
        ================================================= */}

        {isTenant && (
          <section
            className="
              rounded-2xl
              border
              border-[var(--primary)]/20
              bg-[var(--brand-primary-soft)]
              p-4
              sm:p-5
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >

              {/* ICON */}

              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--surface)]
                  text-[var(--primary)]
                "
              >
                <Tag size={16} />
              </div>


              {/* TENANT INFO */}

              <div
                className="
                  min-w-0
                  flex-1
                "
              >
                <h3
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Scope Customer Type
                </h3>

                <p
                  className="
                    mt-1
                    text-sm
                    font-semibold
                    text-[var(--primary)]
                  "
                >
                  Tenant
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-[var(--text-muted)]
                  "
                >
                  Customer Type ini dimiliki dan
                  dikelola oleh tenant.
                </p>
              </div>
            </div>
          </section>
        )}


        {/* =================================================
            IDENTITAS
        ================================================= */}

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

          <div
            className="
              mb-5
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
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-lg
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <Plus size={14} />
              </div>


              <div>

                <h3
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Identitas Customer Type
                </h3>

                <p
                  className="
                    mt-0.5
                    text-xs
                    leading-5
                    text-[var(--text-muted)]
                  "
                >
                  Informasi dasar Customer Type.
                </p>

              </div>

            </div>

          </div>


          <div
            className="
              space-y-4
            "
          >

            <TextInput
              label="Nama"
              placeholder="Contoh: Retail, Grosir, VIP"
              value={
                form.name
              }
              iconLeft={
                <Tag size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "name",
                  String(value),
                )
              }
            />


            <TextInput
              label="Kode"
              placeholder="Contoh: RETAIL"
              value={
                form.code
              }
              iconLeft={
                <Hash size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "code",
                  String(
                    value,
                  ).toUpperCase(),
                )
              }
            />


            <TextAreaInput
              label="Deskripsi"
              placeholder="Deskripsi Customer Type..."
              value={
                form.description
              }
              iconLeft={
                <FileText size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "description",
                  String(value),
                )
              }
            />

          </div>

        </section>


        {/* =================================================
            KETENTUAN KOMERSIAL
        ================================================= */}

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

          <div
            className="
              mb-5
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
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-lg
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <CreditCard
                  size={14}
                />
              </div>


              <div>

                <h3
                  className="
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Ketentuan Komersial
                </h3>

                <p
                  className="
                    mt-0.5
                    text-xs
                    leading-5
                    text-[var(--text-muted)]
                  "
                >
                  Default transaksi yang akan
                  digunakan Customer Type.
                </p>

              </div>

            </div>

          </div>


          <div
            className="
              space-y-4
            "
          >

            {/* DISCOUNT */}

            <TextInput
              label="Default Diskon (%)"
              placeholder="0"
              value={String(
                form.default_discount,
              )}
              iconLeft={
                <Percent size={17} />
              }
              onChange={(
                value,
              ) => {
                const number =
                  Number(
                    String(
                      value,
                    ).replace(
                      /[^0-9.]/g,
                      "",
                    ),
                  );

                update(
                  "default_discount",
                  Number.isFinite(
                    number,
                  )
                    ? number
                    : 0,
                );
              }}
            />


            {/* CREDIT */}

            <TextInput
              label="Limit Kredit"
              placeholder="0"
              value={
                form.credit_limit
                  ? form.credit_limit.toLocaleString(
                      "id-ID",
                    )
                  : ""
              }
              iconLeft={
                <CreditCard size={17} />
              }
              onChange={(
                value,
              ) => {
                const number =
                  Number(
                    String(
                      value,
                    ).replace(
                      /\D/g,
                      "",
                    ),
                  );

                update(
                  "credit_limit",
                  Number.isFinite(
                    number,
                  )
                    ? number
                    : 0,
                );
              }}
            />


            {/* PAYMENT TERM */}

            <TextInput
              label="Jatuh Tempo"
              placeholder="Jumlah hari"
              value={String(
                form.payment_term,
              )}
              iconLeft={
                <CalendarDays size={17} />
              }
              onChange={(
                value,
              ) => {
                const number =
                  Number(
                    String(
                      value,
                    ).replace(
                      /\D/g,
                      "",
                    ),
                  );

                update(
                  "payment_term",
                  Number.isFinite(
                    number,
                  )
                    ? number
                    : 0,
                );
              }}
            />


            {/* =============================================
                COMMERCIAL SUMMARY
            ============================================= */}

            <div
              className="
                grid
                grid-cols-1
                gap-2
                sm:grid-cols-3
              "
            >

              {/* DISCOUNT */}

              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  px-3
                  py-2.5
                "
              >

                <Percent
                  size={13}
                  className="
                    text-[var(--primary)]
                  "
                />

                <div>

                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Diskon
                  </p>

                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {Number(
                      form.default_discount,
                    ).toFixed(
                      2,
                    )}
                    %
                  </p>

                </div>

              </div>


              {/* CREDIT */}

              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  px-3
                  py-2.5
                "
              >

                <CreditCard
                  size={13}
                  className="
                    text-[var(--primary)]
                  "
                />

                <div>

                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Limit Kredit
                  </p>

                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Rp{" "}
                    {Number(
                      form.credit_limit,
                    ).toLocaleString(
                      "id-ID",
                    )}
                  </p>

                </div>

              </div>


              {/* PAYMENT */}

              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  px-3
                  py-2.5
                "
              >

                <CalendarDays
                  size={13}
                  className="
                    text-[var(--primary)]
                  "
                />

                <div>

                  <p
                    className="
                      text-[9px]
                      text-[var(--text-soft)]
                    "
                  >
                    Tempo
                  </p>

                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {
                      form.payment_term
                    }{" "}
                    Hari
                  </p>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            STATUS
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-2
          "
        >

          <CheckboxFilterItem
            label="Customer Type Aktif"
            description={
              isTenant
                ? "Customer Type aktif dapat digunakan oleh customer dan transaksi pada tenant."
                : "Customer Type aktif dapat digunakan oleh customer dan transaksi pada perusahaan."
            }
            checked={
              form.is_active
            }
            onChange={(
              checked,
            ) =>
              update(
                "is_active",
                checked,
              )
            }
            variant="soft"
            fullWidth
            badge={{
              label:
                form.is_active
                  ? "Aktif"
                  : "Nonaktif",

              tone:
                form.is_active
                  ? "success"
                  : "neutral",
            }}
          />

        </section>

      </div>

    </Drawer>
  );
}
