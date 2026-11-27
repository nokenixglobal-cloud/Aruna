//======================================================
// apps\web\shared\base-features\cash-accounts\components\CashAccountsForm.tsx
//======================================================

"use client";

import TextInput from "@/components/ui/forms/TextInput";
import UploadField from "@/components/ui/forms/UploadField";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  CashAccountFormData,
  CashAccountMode,
  BankPaymentChannel,
} from "../types/cash-account.types";

/* =====================================================
   PROPS
===================================================== */

interface CashAccountUnit {
  unitUuid: string;
  unitName: string;
}

interface CashAccountsFormProps {
  form: CashAccountFormData;
  mode: CashAccountMode;
  units: CashAccountUnit[];
  loading?: boolean;
  uploadingLogo?: boolean;

  accountTypes: {
    value: string;
    label: string;
  }[];

  onChange: <K extends keyof CashAccountFormData>(
    field: K,
    value: CashAccountFormData[K],
  ) => void;

  onUploadLogo: (
    file: File,
  ) => Promise<void>;
}

/* =====================================================
   PAYMENT CHANNELS
===================================================== */

const PAYMENT_CHANNEL_OPTIONS: {
  value: BankPaymentChannel;
  label: string;
  description: string;
}[] = [
  {
    value: "QRIS",
    label: "QRIS",
    description: "Pembayaran melalui QRIS.",
  },
  {
    value: "VA",
    label: "Virtual Account",
    description: "Pembayaran melalui nomor virtual account.",
  },
  {
    value: "DEBIT",
    label: "Kartu Debit",
    description: "Pembayaran menggunakan kartu debit.",
  },
  {
    value: "CREDIT",
    label: "Kartu Kredit",
    description: "Pembayaran menggunakan kartu kredit.",
  },
  {
    value: "GIRO",
    label: "Giro",
    description: "Pembayaran menggunakan rekening giro.",
  },
  {
    value: "CHEQUE",
    label: "Cek",
    description: "Pembayaran menggunakan cek.",
  },
];

/* =====================================================
   E-WALLET PROVIDERS
===================================================== */

const E_WALLET_PROVIDERS = [
  {
    value: "OVO",
    label: "OVO",
  },
  {
    value: "GOPAY",
    label: "GoPay",
  },
  {
    value: "DANA",
    label: "DANA",
  },
  {
    value: "SHOPEEPAY",
    label: "ShopeePay",
  },
  {
    value: "LINKAJA",
    label: "LinkAja",
  },
  {
    value: "LAINNYA",
    label: "Lainnya",
  },
];

/* =====================================================
   COMPONENT
===================================================== */

export default function CashAccountsForm({
  form,
  mode,
  units,
  loading,
  uploadingLogo,
  onChange,
  onUploadLogo,
  accountTypes,
}: CashAccountsFormProps) {

  const isKas =
    form.accountType === "KAS";

  const isBank =
    form.accountType === "BANK";

  const isEWallet =
    form.accountType === "E-WALLET";

  const accountLogoInitials = (
    form.bankName?.trim() ||
    form.provider?.trim() ||
    form.accountName?.trim() ||
    form.accountType ||
    "A"
  )
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const unitOptions =
    units.map((unit) => ({
      value: unit.unitUuid,
      label: unit.unitName,
    }));

  const disabled =
    loading ||
    uploadingLogo;

  return (
    <div className="space-y-6">

      {/* ==========================================
          INFORMASI AKUN
      ========================================== */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div className="mb-4">
          <h3
            className="
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Informasi Akun
          </h3>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            Tentukan nama, jenis, dan kode akun
            yang digunakan dalam pencatatan keuangan.
          </p>
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-4
          "
        >
          <TextInput
            label="Nama Akun"
            placeholder={
              isKas
                ? "Contoh: Kas Utama"
                : isBank
                  ? "Contoh: Rekening Operasional BCA"
                  : "Contoh: E-Wallet Operasional"
            }
            value={
              form.accountName
            }
            onChange={(value) =>
              onChange(
                "accountName",
                String(value),
              )
            }
          />

          <SearchableSelect
            label="Jenis Akun"
            value={
              form.accountType
            }
            onChange={(value) =>
              onChange(
                "accountType",
                value as CashAccountFormData["accountType"],
              )
            }
            options={accountTypes}
            disabled={disabled}
          />

          <TextInput
            label="Kode Akun"
            placeholder="Contoh: 1101, 1102, 1201"
            value={
              form.accountCode
            }
            onChange={(value) =>
              onChange(
                "accountCode",
                String(value),
              )
            }
          />
        </div>
      </div>


      {/* ==========================================
          UNIT USAHA
      ========================================== */}

      {mode === "COMPANY" && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-4">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Unit Usaha
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Pilih Unit Usaha yang diperbolehkan
              menggunakan akun ini.
            </p>
          </div>

          {units.length === 0 ? (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                px-4
                py-5
                text-center
                text-xs
                text-[var(--text-muted)]
              "
            >
              Belum ada Unit Usaha.
            </div>
          ) : (
            <SearchableSelect
              placeholder="Pilih Unit Usaha"
              searchPlaceholder="Cari Unit Usaha..."
              emptyMessage="Unit Usaha tidak ditemukan"
              multiple
              options={unitOptions}
              value={
                form.unitUuids ?? []
              }
              disabled={disabled}
              onChange={(value) =>
                onChange(
                  "unitUuids",
                  value,
                )
              }
              renderOption={({
                option,
                selected,
              }) => (
                <CheckboxFilterItem
                  label={option.label}
                  checked={selected}
                  disabled={
                    option.disabled
                  }
                  onChange={() =>
                    undefined
                  }
                  variant="default"
                  size="md"
                  fullWidth
                />
              )}
            />
          )}
        </div>
      )}


      {/* ==========================================
          KAS
      ========================================== */}

      {isKas && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-4">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Akun Kas
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Akun ini digunakan untuk mencatat
              saldo kas fisik/internal.
            </p>
          </div>

          <div
            className="
              rounded-xl
              border
              border-dashed
              border-[var(--border-soft)]
              bg-[var(--card)]
              px-4
              py-4
              text-xs
              leading-5
              text-[var(--text-muted)]
            "
          >
            Tidak diperlukan informasi rekening,
            provider, atau payment channel untuk
            akun Kas.
          </div>
        </div>
      )}


      {/* ==========================================
          BANK
      ========================================== */}

      {isBank && (
        <>
          {/* ----------------------------------------
              DETAIL REKENING
          ---------------------------------------- */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              sm:p-5
            "
          >
            <div className="mb-4">
              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Detail Rekening Bank
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Isi informasi rekening bank yang
                digunakan sebagai sumber dana.
              </p>
            </div>

            <div
              className="
                grid
                grid-cols-1
                gap-4
              "
            >
              <TextInput
                label="Nama Bank"
                placeholder="Contoh: Mandiri, BCA, BRI, BNI"
                value={
                  form.bankName ?? ""
                }
                onChange={(value) =>
                  onChange(
                    "bankName",
                    String(value),
                  )
                }
              />

              <TextInput
                label="No. Rekening"
                placeholder="Contoh: 160001243114"
                value={
                  form.accountNumber ?? ""
                }
                onChange={(value) =>
                  onChange(
                    "accountNumber",
                    String(value),
                  )
                }
              />

              <TextInput
                label="Pemilik Rekening"
                placeholder="Contoh: PT. Aruna System"
                value={
                  form.accountHolderName
                }
                onChange={(value) =>
                  onChange(
                    "accountHolderName",
                    String(value),
                  )
                }
              />
            </div>
          </div>


          {/* ----------------------------------------
              PAYMENT CHANNEL
          ---------------------------------------- */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              sm:p-5
            "
          >
            <div className="mb-4">
              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Payment Channel
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Pilih channel pembayaran yang
                tersedia melalui rekening bank ini.
              </p>
            </div>

            <div
              className="
                grid
                grid-cols-1
                gap-2
                sm:grid-cols-2
              "
            >
              {PAYMENT_CHANNEL_OPTIONS.map(
                (channel) => {
                  const checked =
                    form.paymentChannels.includes(
                      channel.value,
                    );

                  return (
                    <CheckboxFilterItem
                      key={
                        channel.value
                      }
                      label={
                        channel.label
                      }
                      description={
                        channel.description
                      }
                      checked={
                        checked
                      }
                      disabled={
                        disabled
                      }
                      onChange={(
                        value,
                      ) => {

                        const current =
                          form.paymentChannels;

                        onChange(
                          "paymentChannels",
                          value
                            ? [
                                ...current,
                                channel.value,
                              ].filter(
                                (
                                  item,
                                  index,
                                  array,
                                ) =>
                                  array.indexOf(
                                    item,
                                  ) === index,
                              )
                            : current.filter(
                                (
                                  item,
                                ) =>
                                  item !==
                                  channel.value,
                              ),
                        );

                      }}
                      variant="card"
                      size="md"
                      fullWidth
                    />
                  );
                },
              )}
            </div>
          </div>
        </>
      )}


      {/* ==========================================
          E-WALLET
      ========================================== */}

      {isEWallet && (
        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-4">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail E-Wallet
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Tentukan provider dan identitas
              akun E-Wallet yang menyimpan saldo.
            </p>
          </div>

          <div
            className="
              grid
              grid-cols-1
              gap-4
            "
          >
            <SearchableSelect
              label="Provider E-Wallet"
              placeholder="Pilih Provider"
              searchPlaceholder="Cari provider..."
              emptyMessage="Provider tidak ditemukan"
              value={
                form.provider ?? ""
              }
              options={
                E_WALLET_PROVIDERS
              }
              disabled={disabled}
              onChange={(value) =>
                onChange(
                  "provider",
                  String(value),
                )
              }
            />

            <TextInput
              label="ID / Nomor Akun"
              placeholder="Contoh: 081234567890"
              value={
                form.accountNumber ?? ""
              }
              onChange={(value) =>
                onChange(
                  "accountNumber",
                  String(value),
                )
              }
            />
          </div>
        </div>
      )}


      {/* ==========================================
          LOGO
      ========================================== */}

      <div
        className="
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <UploadField
          label={
            isBank
              ? "Logo Bank"
              : isEWallet
                ? "Logo E-Wallet"
                : "Logo Akun"
          }
          accept="image/*"
          maxSizeKB={200}
          multiple={false}
          compact
          compactFallback={(
            <span className="flex h-7 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--brand-primary-soft)] text-[10px] font-bold text-[var(--brand-primary)]">
              {accountLogoInitials}
            </span>
          )}
          value={
            form.bankLogo ??
            undefined
          }
          onChange={async (
            files: File[],
          ) => {

            const file =
              files[0];

            if (!file) {
              onChange(
                "bankLogo",
                null,
              );

              return;
            }

            await onUploadLogo(
              file,
            );
          }}
        />
        <p className="mt-2 text-[11px] leading-4 text-[var(--text-soft)]">
          Upload logo. Maksimal 200 KB.
        </p>
      </div>


      {/* ==========================================
          KETERANGAN
      ========================================== */}

      <TextInput
        label="Keterangan"
        placeholder={
          isKas
            ? "Contoh: Kas kecil kantor"
            : isBank
              ? "Contoh: Rekening utama untuk operasional perusahaan"
              : "Contoh: E-Wallet untuk transaksi operasional"
        }
        value={
          form.description
        }
        onChange={(value) =>
          onChange(
            "description",
            String(value),
          )
        }
      />

    </div>
  );
}
