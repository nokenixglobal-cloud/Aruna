//==============================================================
// apps\web\shared\unit-features\customers\components\CustomerFormDrawer.tsx
//==============================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  CalendarDays,
  CreditCard,
  FileText,
  Hash,
  Landmark,
  MapPin,
  Mail,
  NotebookPen,
  Percent,
  Phone,
  ReceiptText,
  Tag,
  User,
  UserRound,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  Customer,
  CustomerFormValues,
  CustomerMode,
  CustomerTypeOption,
} from "../types/customer.types";


/* =====================================================
   PROPS
===================================================== */

interface Props {
  open: boolean;

  onClose: () => void;

  onSubmit: (
    values: CustomerFormValues,
    documents: File[],
  ) => Promise<void> | void;

  initialValue?: Customer | null;

  submitting?: boolean;

  customerTypes: CustomerTypeOption[];

  /*
   * Mode:
   *
   * COMPANY
   * -> Company membuat/mengelola customer
   *    untuk Unit Usaha.
   *
   * UNIT
   * -> Unit mengelola customer miliknya sendiri.
   *
   * TENANT
   * -> Tenant membuat/mengelola customer tenant.
   */
  mode: CustomerMode;

  /*
   * Unit berasal dari context halaman.
   * Bukan input user.
   *
   * Tidak digunakan pada TENANT.
   */
  unitUuid?: string | null;

  unitName?: string | null;
}


/* =====================================================
   EMPTY FORM
===================================================== */

const EMPTY_FORM: CustomerFormValues = {
  /* ================= BASIC ================= */

  name: "",

  legal_name: "",

  phone: "",

  email: "",

  address: "",

  code: "",

  /* ================= CUSTOMER TYPE ================= */

  customer_type_id: "",

  /* ================= LEGALITAS ================= */

  npwp: "",

  nib: "",

  /* ================= PIC ================= */

  pic_name: "",

  pic_phone: "",

  /* ================= BANK ================= */

  bank_name: "",

  bank_account: "",

  bank_account_name: "",

  /* ================= DOCUMENT ================= */

  document_urls: [],

  /* ================= BUSINESS ================= */

  tags: null,

  notes: "",

  /* ================= STATUS ================= */

  is_active: true,

  is_default: false,

  is_company: false,

  /* ================= RELATION ================= */

  anggota_id: "",

  /* ================= SOURCE ================= */

  source: "manual",

  /* ================= PROFILE ================= */

  birth_date: "",

  established_date: "",

  gender: "",
};


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerFormDrawer({
  open,
  onClose,
  onSubmit,
  initialValue = null,
  submitting = false,
  customerTypes,
  mode,
  unitUuid = null,
  unitName = null,
}: Props) {

  const [form, setForm] =
    useState<CustomerFormValues>(
      EMPTY_FORM,
    );

  const [newDocuments, setNewDocuments] =
    useState<File[]>([]);


  /* ===================================================
     MODE
  =================================================== */

  const isEdit =
    Boolean(initialValue);

  const isTenant =
    mode === "TENANT";

  const isCompany =
    mode === "COMPANY";

  const isUnit =
    mode === "UNIT";


  /* ===================================================
     CONTEXT LABEL
  =================================================== */

  const contextTitle =
    isTenant
      ? "Tenant"
      : isUnit
        ? "Unit Usaha"
        : "Unit Usaha";

  const contextDescription =
    isTenant
      ? "Customer ini berada dalam scope Tenant."
      : isUnit
        ? "Customer ini dikelola oleh Unit Usaha."
        : "Customer ini dikelola oleh perusahaan untuk Unit Usaha.";


  /* ===================================================
     SELECTED CUSTOMER TYPE
  =================================================== */

  const selectedCustomerType =
    useMemo(
      () =>
        customerTypes.find(
          (item) =>
            item.id ===
            form.customer_type_id,
        ) ?? null,
      [
        customerTypes,
        form.customer_type_id,
      ],
    );


  /* ===================================================
     CUSTOMER TYPE OPTIONS
  =================================================== */

  const customerTypeOptions =
    useMemo(
      () =>
        customerTypes
          .filter(
            (item) =>
              item.is_active !== false ||
              item.id ===
                form.customer_type_id,
          )
          .map((item) => ({
            value: item.id,

            label:
              item.code
                ? `${item.name} (${item.code})`
                : item.name,
          })),
      [
        customerTypes,
        form.customer_type_id,
      ],
    );


  /* ===================================================
     LOAD INITIAL VALUE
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
        /* ================= BASIC ================= */

        name:
          initialValue.name ??
          "",

        legal_name:
          initialValue.legal_name ??
          "",

        phone:
          initialValue.phone ??
          "",

        email:
          initialValue.email ??
          "",

        address:
          initialValue.address ??
          "",

        code:
          initialValue.code ??
          "",

        /* ================= CUSTOMER TYPE ================= */

        customer_type_id:
          initialValue.customer_type_id ??
          initialValue.customer_type?.id ??
          "",

        /* ================= LEGALITAS ================= */

        npwp:
          initialValue.npwp ??
          "",

        nib:
          initialValue.nib ??
          "",

        /* ================= PIC ================= */

        pic_name:
          initialValue.pic_name ??
          "",

        pic_phone:
          initialValue.pic_phone ??
          "",

        /* ================= BANK ================= */

        bank_name:
          initialValue.bank_name ??
          "",

        bank_account:
          initialValue.bank_account ??
          "",

        bank_account_name:
          initialValue.bank_account_name ??
          "",

        /* ================= DOCUMENT ================= */

        document_urls:
          Array.isArray(
            initialValue.document_urls,
          )
            ? initialValue.document_urls
            : [],

        /* ================= BUSINESS ================= */

        tags:
          initialValue.tags ??
          null,

        notes:
          initialValue.notes ??
          "",

        /* ================= STATUS ================= */

        is_active:
          initialValue.is_active !==
          false,

        is_default:
          initialValue.is_default ===
          true,

        is_company:
          initialValue.is_company ===
          true,

        /* ================= RELATION ================= */

        anggota_id:
          initialValue.anggota_id ??
          "",

        /* ================= SOURCE ================= */

        source:
          initialValue.source ??
          "manual",

        /* ================= PROFILE ================= */

        birth_date:
          initialValue.birth_date ??
          "",

        established_date:
          initialValue.established_date ??
          "",

        gender:
          initialValue.gender ??
          "",
      });

      setNewDocuments([]);

      return;
    }


    /* ================================================
       CREATE
    ================================================ */

    setForm({
      ...EMPTY_FORM,
      document_urls: [],
    });

    setNewDocuments([]);

  }, [
    open,
    initialValue,
  ]);


  /* ===================================================
     UPDATE FIELD
  =================================================== */

  const update = <
    K extends keyof CustomerFormValues,
  >(
    key: K,
    value: CustomerFormValues[K],
  ) => {
    setForm(
      (current) => ({
        ...current,
        [key]: value,
      }),
    );
  };


  /* ===================================================
     CUSTOMER TYPE CHANGE
  =================================================== */

  const handleCustomerTypeChange =
    (value: string) => {
      update(
        "customer_type_id",
        value,
      );
    };


  /* ===================================================
     REMOVE EXISTING DOCUMENT
  =================================================== */

  const handleRemoveExistingDocument =
    (
      urls: string[],
    ) => {
      update(
        "document_urls",
        urls,
      );
    };


  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit =
    async () => {

      const name =
        form.name.trim();

      const phone =
        form.phone.trim();

      const customerTypeId =
        form.customer_type_id.trim();


      /* ================================================
         VALIDATION
      ================================================ */

      if (!name) {
        return;
      }

      if (!phone) {
        return;
      }

      if (!customerTypeId) {
        return;
      }


      /*
       * Company / Unit:
       * Unit wajib tersedia.
       *
       * Tenant:
       * Tidak menggunakan Unit.
       */
      if (
        !isTenant &&
        !unitUuid?.trim()
      ) {
        return;
      }


      /* ================================================
         PAYLOAD
      ================================================ */

      const payload:
        CustomerFormValues = {

        /* ================= BASIC ================= */

        name,

        legal_name:
          form.legal_name?.trim() ||
          undefined,

        phone,

        email:
          form.email?.trim() ||
          undefined,

        address:
          form.address?.trim() ||
          undefined,

        code:
          form.code?.trim()
            .toUpperCase() ||
          undefined,


        /* ================= CUSTOMER TYPE ================= */

        customer_type_id:
          customerTypeId,


        /* ================= LEGALITAS ================= */

        npwp:
          form.npwp?.trim() ||
          undefined,

        nib:
          form.nib?.trim() ||
          undefined,


        /* ================= PIC ================= */

        pic_name:
          form.pic_name?.trim() ||
          undefined,

        pic_phone:
          form.pic_phone?.trim() ||
          undefined,


        /* ================= BANK ================= */

        bank_name:
          form.bank_name?.trim() ||
          undefined,

        bank_account:
          form.bank_account?.trim() ||
          undefined,

        bank_account_name:
          form.bank_account_name?.trim() ||
          undefined,


        /* ================= DOCUMENT ================= */

        document_urls:
          form.document_urls ||
          [],


        /* ================= BUSINESS ================= */

        tags:
          form.tags ??
          null,

        notes:
          form.notes?.trim() ||
          undefined,


        /* ================= STATUS ================= */

        is_active:
          form.is_active,

        is_default:
          form.is_default,

        is_company:
          form.is_company,


        /* ================= RELATION ================= */

        anggota_id:
          form.anggota_id?.trim() ||
          undefined,


        /* ================= PROFILE ================= */

        birth_date:
          form.birth_date ||
          undefined,

        established_date:
          form.established_date ||
          undefined,

        gender:
          form.gender?.trim() ||
          undefined,


        /* ================= SOURCE ================= */

        source:
          form.source?.trim() ||
          "manual",
      };


      await onSubmit(
        {
          ...payload,

          /*
           * Ownership unit berasal dari
           * context halaman.
           *
           * TENANT selalu null.
           */
          unit_uuid:
            isTenant
              ? null
              : unitUuid,
        } as CustomerFormValues,
        newDocuments,
      );
    };


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        isEdit
          ? "Edit Customer"
          : "Tambah Customer"
      }
      description={
        isEdit
          ? "Perbarui informasi customer dan Customer Type."
          : isTenant
            ? "Masukkan informasi customer tenant dan tentukan Customer Type yang digunakan."
            : "Masukkan informasi customer dan tentukan Customer Type yang digunakan."
      }
      size="lg"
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

          <ActionButton
            variant="primary"
            className="
              flex-1
              justify-center
            "
            loading={submitting}
            disabled={
              submitting ||
              !form.name.trim() ||
              !form.phone.trim() ||
              !form.customer_type_id.trim() ||
              (!isTenant &&
                !unitUuid?.trim())
            }
            onClick={
              handleSubmit
            }
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Update Customer"
                : "Simpan Customer"}
          </ActionButton>
        </div>
      }
    >

      {/* =================================================
          CONTEXT
      ================================================= */}

      {(
        !isTenant &&
        unitName
      ) && (
        <div
          className="
            mb-4
            rounded-xl
            border
            border-[var(--primary)]/20
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            {contextTitle}
          </p>

          <p
            className="
              mt-1
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            {unitName}
          </p>

          <p
            className="
              mt-1
              text-[10px]
              leading-4
              text-[var(--text-muted)]
            "
          >
            {contextDescription}
          </p>
        </div>
      )}


      {isTenant && (
        <div
          className="
            mb-4
            rounded-xl
            border
            border-[var(--primary)]/20
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            Tenant
          </p>

          <p
            className="
              mt-1
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Customer Tenant
          </p>

          <p
            className="
              mt-1
              text-[10px]
              leading-4
              text-[var(--text-muted)]
            "
          >
            Customer ini berada pada scope
            Tenant dan tidak terikat pada Unit Usaha.
          </p>
        </div>
      )}


      <div
        className="
          space-y-5
        "
      >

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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Identitas Customer
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Informasi dasar untuk
              mengenali customer.
            </p>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <TextInput
              label="Nama Customer"
              placeholder="Contoh: PT. Sumber Makmur"
              value={
                form.name
              }
              iconLeft={
                <UserRound size={17} />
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
              label="Nama Legal / Perusahaan"
              placeholder="Nama resmi sesuai dokumen"
              value={
                form.legal_name
              }
              iconLeft={
                <Building2 size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "legal_name",
                  String(value),
                )
              }
            />

            <TextInput
              label="Kode Customer"
              placeholder="Kode customer"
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
                  String(value),
                )
              }
            />

            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-2
              "
            >
              <CheckboxFilterItem
                label="Customer Perusahaan"
                description="
                  Tandai jika customer merupakan
                  badan usaha atau perusahaan.
                "
                checked={
                  form.is_company
                }
                onChange={(
                  checked,
                ) =>
                  update(
                    "is_company",
                    checked,
                  )
                }
                variant="soft"
                fullWidth
                badge={{
                  label:
                    form.is_company
                      ? "Perusahaan"
                      : "Individu",

                  tone:
                    form.is_company
                      ? "success"
                      : "neutral",
                }}
              />
            </div>
          </div>
        </section>


        {/* =================================================
            CUSTOMER TYPE
        ================================================= */}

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
              mb-5
              flex
              items-start
              gap-3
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
                bg-[var(--surface)]
                text-[var(--primary)]
              "
            >
              <Tag size={16} />
            </div>

            <div>
              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Customer Type
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Tentukan tipe customer
                berdasarkan Customer Type
                yang sudah dikonfigurasi.
              </p>
            </div>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <SearchableSelect
              label="Customer Type"
              placeholder="Pilih Customer Type"
              searchPlaceholder="Cari Customer Type..."
              emptyMessage="Customer Type tidak ditemukan"
              value={
                form.customer_type_id
              }
              options={
                customerTypeOptions
              }
              multiple={false}
              onChange={(
                value,
              ) =>
                typeof value ===
                  "string" &&
                handleCustomerTypeChange(
                  value,
                )
              }
            />

            {selectedCustomerType && (
              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  p-3
                "
              >
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                  "
                >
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
                      {
                        selectedCustomerType.name
                      }
                    </p>

                    {selectedCustomerType.code && (
                      <p
                        className="
                          mt-0.5
                          text-[10px]
                          font-medium
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        {
                          selectedCustomerType.code
                        }
                      </p>
                    )}
                  </div>
                </div>

                {selectedCustomerType.description && (
                  <p
                    className="
                      mt-2
                      text-xs
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    {
                      selectedCustomerType.description
                    }
                  </p>
                )}

                <div
                  className="
                    mt-3
                    grid
                    grid-cols-1
                    gap-2
                    sm:grid-cols-3
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      gap-2
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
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
                        Default Diskon
                      </p>

                      <p
                        className="
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {Number(
                          selectedCustomerType.default_discount ??
                            0,
                        ).toFixed(2)}
                        %
                      </p>
                    </div>
                  </div>

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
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
                          selectedCustomerType.credit_limit ??
                            0,
                        ).toLocaleString(
                          "id-ID",
                        )}
                      </p>
                    </div>
                  </div>

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                      rounded-xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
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
                        Jatuh Tempo
                      </p>

                      <p
                        className="
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {Number(
                          selectedCustomerType.payment_term ??
                            0,
                        )}{" "}
                        Hari
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>


        {/* =================================================
            LEGALITAS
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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Legalitas
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Identitas legal customer
              jika tersedia.
            </p>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <TextInput
              label="NPWP"
              placeholder="__.___.___._-___.___"
              value={
                form.npwp
              }
              iconLeft={
                <ReceiptText size={17} />
              }
              onChange={(
                value,
              ) => {
                const digits =
                  String(
                    value,
                  )
                    .replace(
                      /\D/g,
                      "",
                    )
                    .slice(
                      0,
                      15,
                    );

                const parts = [
                  digits.slice(
                    0,
                    2,
                  ),
                  digits.slice(
                    2,
                    5,
                  ),
                  digits.slice(
                    5,
                    8,
                  ),
                  digits.slice(
                    8,
                    9,
                  ),
                  digits.slice(
                    9,
                    12,
                  ),
                  digits.slice(
                    12,
                    15,
                  ),
                ];

                let formatted =
                  parts[0];

                if (
                  digits.length > 2
                ) {
                  formatted +=
                    `.${parts[1]}`;
                }

                if (
                  digits.length > 5
                ) {
                  formatted +=
                    `.${parts[2]}`;
                }

                if (
                  digits.length > 8
                ) {
                  formatted +=
                    `.${parts[3]}`;
                }

                if (
                  digits.length > 9
                ) {
                  formatted +=
                    `-${parts[4]}`;
                }

                if (
                  digits.length > 12
                ) {
                  formatted +=
                    `.${parts[5]}`;
                }

                update(
                  "npwp",
                  formatted,
                );
              }}
            />

            <TextInput
              label="NIB"
              placeholder="Nomor Induk Berusaha"
              value={
                form.nib
              }
              iconLeft={
                <FileText size={17} />
              }
              onChange={(
                value,
              ) => {
                const digits =
                  String(
                    value,
                  )
                    .replace(
                      /\D/g,
                      "",
                    )
                    .slice(
                      0,
                      13,
                    );

                update(
                  "nib",
                  digits,
                );
              }}
            />
          </div>
        </section>


        {/* =================================================
            KONTAK & ALAMAT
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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Kontak & Alamat
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Informasi komunikasi dan
              alamat customer.
            </p>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <TextInput
              label="No. Telepon"
              placeholder="Nomor telepon customer"
              value={
                form.phone
              }
              iconLeft={
                <Phone size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "phone",
                  String(value),
                )
              }
            />

            <TextInput
              label="Email"
              placeholder="Email customer"
              value={
                form.email
              }
              iconLeft={
                <Mail size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "email",
                  String(value),
                )
              }
            />

            <TextAreaInput
              label="Alamat"
              placeholder="Alamat lengkap customer"
              value={
                form.address
              }
              iconLeft={
                <MapPin size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "address",
                  String(value),
                )
              }
            />
          </div>
        </section>


        {/* =================================================
            PIC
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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              PIC Customer
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Contact person utama customer.
            </p>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <TextInput
              label="Nama PIC"
              placeholder="Nama contact person"
              value={
                form.pic_name
              }
              iconLeft={
                <User size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "pic_name",
                  String(value),
                )
              }
            />

            <TextInput
              label="No. HP PIC"
              placeholder="Nomor HP contact person"
              value={
                form.pic_phone
              }
              iconLeft={
                <Phone size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "pic_phone",
                  String(value),
                )
              }
            />
          </div>
        </section>


        {/* =================================================
            REKENING BANK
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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Rekening Bank
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Rekening yang digunakan
              untuk transaksi customer.
            </p>
          </div>

          <div
            className="
              space-y-4
            "
          >
            <TextInput
              label="Nama Bank"
              placeholder="Contoh: BCA, BRI, BNI, Mandiri"
              value={
                form.bank_name
              }
              iconLeft={
                <Landmark size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "bank_name",
                  String(value),
                )
              }
            />

            <TextInput
              label="No. Rekening"
              placeholder="Nomor rekening customer"
              value={
                form.bank_account
              }
              iconLeft={
                <CreditCard size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "bank_account",
                  String(value),
                )
              }
            />

            <TextInput
              label="Atas Nama Rekening"
              placeholder="Nama pemilik rekening"
              value={
                form.bank_account_name
              }
              iconLeft={
                <UserRound size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "bank_account_name",
                  String(value),
                )
              }
            />
          </div>
        </section>


        {/* =================================================
            DOKUMEN & STATUS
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
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Dokumen & Status
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Dokumen pendukung dan status
              customer.
            </p>
          </div>

          <div
            className="
              space-y-5
            "
          >
            <UploadDocumentField
              label="Dokumen Pendukung"
              value={
                newDocuments
              }
              onChange={
                setNewDocuments
              }
              existingUrls={
                form.document_urls
              }
              onRemoveExisting={
                handleRemoveExistingDocument
              }
              multiple
              accept="
                .pdf,
                .doc,
                .docx,
                .xls,
                .xlsx,
                .jpg,
                .jpeg,
                .png
              "
              helperText="
                Pilih dokumen pendukung customer.
                Dokumen akan diproses saat disimpan.
              "
              disabled={
                submitting
              }
            />


            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-2
              "
            >
              <CheckboxFilterItem
                label="Customer Aktif"
                description="
                  Customer aktif dapat digunakan
                  dalam transaksi perusahaan.
                "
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
            </div>


            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-2
              "
            >
              <CheckboxFilterItem
                label="Customer Default"
                description="
                  Tandai sebagai customer default
                  jika diperlukan oleh sistem.
                "
                checked={
                  form.is_default
                }
                onChange={(
                  checked,
                ) =>
                  update(
                    "is_default",
                    checked,
                  )
                }
                variant="soft"
                fullWidth
                badge={{
                  label:
                    form.is_default
                      ? "Default"
                      : "Normal",

                  tone:
                    form.is_default
                      ? "success"
                      : "neutral",
                }}
              />
            </div>


            <TextAreaInput
              label="Catatan"
              placeholder="
                Catatan tambahan mengenai customer...
              "
              value={
                form.notes
              }
              iconLeft={
                <NotebookPen size={17} />
              }
              onChange={(
                value,
              ) =>
                update(
                  "notes",
                  String(value),
                )
              }
            />
          </div>
        </section>

      </div>
    </Drawer>
  );
}

