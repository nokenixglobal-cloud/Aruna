//===============================================================
// apps\web\app\dashboard\(company)\keuangan\hutang\tambah\page.tsx
//===============================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCardIcon,
  Landmark,
  Calculator,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

/* ================= TYPES ================= */

type HutangKategori =
  | "PINJAMAN_BANK"
  | "SUPPLIER"
  | "SEWA"
  | "LAINNYA";

type SkemaAngsuran =
  | "BULANAN"
  | "TRIWULAN"
  | "TAHUNAN";

type AccountOption = {
  label: string;
  value: string;
};

/* ================= UTILS ================= */

const formatRupiah = (value: number) =>
  `Rp ${value.toLocaleString("id-ID")}`;

/* ================= PAGE ================= */

export default function TambahHutangPage() {
  const router = useRouter();

  /* ================= STATE ================= */

  const [loading, setLoading] =
    useState(false);

  const [tanggal, setTanggal] =
    useState("");

  const [jatuhTempo, setJatuhTempo] =
    useState("");

  const [kategori, setKategori] =
    useState<HutangKategori>(
      "PINJAMAN_BANK",
    );

  const [kreditur, setKreditur] =
    useState("");

  const [nilai, setNilai] =
    useState(0);

  const [nilaiDisplay, setNilaiDisplay] =
    useState("");

  const [keterangan, setKeterangan] =
    useState("");

  const [akunKasId, setAkunKasId] =
    useState("");

  const [akunKasOptions, setAkunKasOptions] =
    useState<AccountOption[]>([]);

  /* ================= PINJAMAN BANK ================= */

  const [tenor, setTenor] =
    useState<number>(0);

  const [bunga, setBunga] =
    useState<number>(0);

  const [skemaAngsuran, setSkemaAngsuran] =
    useState<SkemaAngsuran>("BULANAN");

  /* ================= DERIVED ================= */

  const totalBunga = useMemo(() => {
    if (kategori !== "PINJAMAN_BANK") {
      return 0;
    }

    return (
      (nilai * bunga * tenor) /
      1200
    );
  }, [
    nilai,
    bunga,
    tenor,
    kategori,
  ]);

  const totalHutang =
    nilai + totalBunga;

  const estimasiAngsuran =
    useMemo(() => {
      if (
        kategori !== "PINJAMAN_BANK" ||
        tenor <= 0
      ) {
        return 0;
      }

      let pembagi = tenor;

      if (
        skemaAngsuran === "TRIWULAN"
      ) {
        pembagi = tenor / 3;
      }

      if (
        skemaAngsuran === "TAHUNAN"
      ) {
        pembagi = tenor / 12;
      }

      return pembagi > 0
        ? totalHutang / pembagi
        : 0;
    }, [
      kategori,
      tenor,
      totalHutang,
      skemaAngsuran,
    ]);

  const isValid =
    Boolean(
      tanggal &&
        kreditur &&
        nilai > 0 &&
        kategori &&
        akunKasId &&
        (kategori !==
          "PINJAMAN_BANK" ||
          (tenor > 0 &&
            bunga >= 0)),
    );

  /* ================= LOAD ACCOUNTS ================= */

  useEffect(() => {
    let mounted = true;

    const loadAccounts =
      async () => {
        try {
          const response =
            await axios.get(
              "/company/accounting/accounts",
            );

          const accounts =
            Array.isArray(
              response.data,
            )
              ? response.data
              : response.data?.data ??
                [];

          const options =
            accounts
              .filter(
                (account: any) =>
                  account.accountType ===
                    "CASH" ||
                  account.accountType ===
                    "BANK",
              )
              .map(
                (
                  account: any,
                ) => ({
                  label:
                    account.accountName,
                  value:
                    account.id,
                }),
              );

          if (mounted) {
            setAkunKasOptions(
              options,
            );
          }
        } catch (error) {
          console.error(
            "LOAD CASH/BANK ACCOUNTS ERROR",
            error,
          );
        }
      };

    loadAccounts();

    return () => {
      mounted = false;
    };
  }, []);

  /* ================= SAVE ================= */

  const handleSimpan =
    async () => {
      if (
        !isValid ||
        loading
      ) {
        return;
      }

      setLoading(true);

      try {
        await axios.post(
          "/company/accounting/liabilities",
          {
            transaction_date:
              tanggal,

            due_date:
              kategori ===
              "PINJAMAN_BANK"
                ? undefined
                : jatuhTempo,

            category:
              kategori,

            creditor_name:
              kreditur,

            amount:
              nilai,

            cash_account_id:
              akunKasId,

            description:
              keterangan ||
              undefined,

            loan_detail:
              kategori ===
              "PINJAMAN_BANK"
                ? {
                    tenor_month:
                      tenor,

                    interest_percent:
                      bunga,

                    scheme:
                      skemaAngsuran,

                    total_interest:
                      totalBunga,

                    total_debt:
                      totalHutang,

                    installment_estimate:
                      estimasiAngsuran,
                  }
                : undefined,
          },
        );

        router.push(
          "/dashboard/keuangan/hutang",
        );
      } catch (error: any) {
        console.error(
          "SAVE LIABILITY ERROR",
          error,
        );

        alert(
          error?.response?.data
            ?.message ??
            "Gagal menyimpan hutang.",
        );
      } finally {
        setLoading(false);
      }
    };

  /* ================= UI ================= */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      <div className="mx-auto max-w-6xl space-y-6">

        {/* HEADER */}

        <PageHeader
          title="Tambah Hutang / Pinjaman"
          subtitle="Pencatatan kewajiban perusahaan"
          icon={
            <CreditCardIcon
              size={24}
            />
          }
          className="mt-6"
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() =>
                router.back()
              }
            >
              Kembali
            </ActionButton>
          }
        />

        {/* FORM CARD */}

        <section
          className="
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            text-[var(--fg)]
            shadow-sm
          "
        >

          {/* CARD HEADER */}

          <div
            className="
              relative
              overflow-hidden
              border-b
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-5
              py-5
              sm:px-6
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-12
                -top-16
                h-36
                w-36
                rounded-full
                bg-[var(--primary)]
                opacity-[0.08]
                blur-3xl
              "
            />

            <div className="relative flex items-center gap-3">
              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  text-white
                  shadow-lg
                "
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary), var(--secondary))",
                }}
              >
                <CreditCardIcon
                  size={19}
                />
              </div>

              <div>
                <h2
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Informasi Hutang
                </h2>

                <p
                  className="
                    mt-0.5
                    text-[11px]
                    text-[var(--text-soft)]
                  "
                >
                  Lengkapi data kewajiban
                  perusahaan.
                </p>
              </div>
            </div>
          </div>

          {/* CONTENT */}

          <div className="space-y-7 p-5 sm:p-6">

            {/* BASIC INFORMATION */}

            <div className="space-y-4">
              <div>
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Informasi Utama
                </p>

                <p
                  className="
                    mt-1
                    text-[11px]
                    text-[var(--text-muted)]
                  "
                >
                  Tentukan tanggal,
                  kategori, kreditur,
                  dan rekening tujuan.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">

                <DatePicker
                  label="Tanggal Transaksi"
                  value={tanggal}
                  onChange={(value) =>
                    setTanggal(
                      value ?? "",
                    )
                  }
                />

                {kategori !==
                  "PINJAMAN_BANK" && (
                  <DatePicker
                    label="Jatuh Tempo"
                    value={
                      jatuhTempo
                    }
                    onChange={(
                      value,
                    ) =>
                      setJatuhTempo(
                        value ?? "",
                      )
                    }
                  />
                )}

                <SearchableSelect
                  label="Kategori Hutang"
                  value={kategori}
                  options={[
                    {
                      label:
                        "Pinjaman Bank",
                      value:
                        "PINJAMAN_BANK",
                    },
                    {
                      label:
                        "Hutang Supplier",
                      value:
                        "SUPPLIER",
                    },
                    {
                      label:
                        "Sewa",
                      value: "SEWA",
                    },
                    {
                      label:
                        "Hutang Lainnya",
                      value:
                        "LAINNYA",
                    },
                  ]}
                  onChange={(
                    value,
                  ) =>
                    setKategori(
                      value as HutangKategori,
                    )
                  }
                />

                <TextInput
                  label="Nama Kreditur"
                  value={kreditur}
                  onChange={(value) =>
                    setKreditur(
                      String(value),
                    )
                  }
                />

                <SearchableSelect
                  label="Rekening / Kas Tujuan"
                  value={
                    akunKasId
                  }
                  options={
                    akunKasOptions
                  }
                  onChange={(
                    value,
                  ) =>
                    setAkunKasId(
                      String(value),
                    )
                  }
                />

                <TextInput
                  label="Nilai Hutang"
                  prefix="Rp"
                  value={
                    nilaiDisplay
                  }
                  onChange={(
                    value,
                  ) => {
                    const raw =
                      String(
                        value,
                      ).replace(
                        /\D/g,
                        "",
                      );

                    const amount =
                      Number(
                        raw,
                      );

                    setNilai(
                      amount,
                    );

                    setNilaiDisplay(
                      amount
                        ? amount.toLocaleString(
                            "id-ID",
                          )
                        : "",
                    );
                  }}
                />

              </div>
            </div>

            {/* BANK LOAN */}

            {kategori ===
              "PINJAMAN_BANK" && (
              <div
                className="
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--primary)]/15
                  bg-[var(--surface-soft)]
                "
              >

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    border-b
                    border-[var(--border-soft)]
                    px-4
                    py-4
                  "
                >
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                    "
                  >
                    <Landmark
                      size={17}
                    />
                  </div>

                  <div>
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      Detail Pinjaman Bank
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        text-[var(--text-soft)]
                      "
                    >
                      Atur tenor, bunga,
                      dan skema pembayaran.
                    </p>
                  </div>
                </div>

                <div className="space-y-5 p-4">

                  <div className="grid gap-5 md:grid-cols-3">

                    <TextInput
                      label="Tenor (bulan)"
                      type="number"
                      value={
                        tenor
                      }
                      onChange={(
                        value,
                      ) =>
                        setTenor(
                          Math.max(
                            0,
                            Number(
                              value,
                            ) || 0,
                          ),
                        )
                      }
                    />

                    <TextInput
                      label="Bunga (% / tahun)"
                      type="number"
                      value={
                        bunga
                      }
                      onChange={(
                        value,
                      ) =>
                        setBunga(
                          Math.max(
                            0,
                            Number(
                              value,
                            ) || 0,
                          ),
                        )
                      }
                    />

                    <SearchableSelect
                      label="Skema Angsuran"
                      value={
                        skemaAngsuran
                      }
                      options={[
                        {
                          label:
                            "Bulanan",
                          value:
                            "BULANAN",
                        },
                        {
                          label:
                            "Triwulan",
                          value:
                            "TRIWULAN",
                        },
                        {
                          label:
                            "Tahunan",
                          value:
                            "TAHUNAN",
                        },
                      ]}
                      onChange={(
                        value,
                      ) =>
                        setSkemaAngsuran(
                          value as SkemaAngsuran,
                        )
                      }
                    />

                  </div>

                  {/* CALCULATION */}

                  <div className="grid gap-3 md:grid-cols-3">

                    {[
                      {
                        label:
                          "Total Bunga",
                        value:
                          totalBunga,
                      },
                      {
                        label:
                          "Total Hutang",
                        value:
                          totalHutang,
                      },
                      {
                        label:
                          "Estimasi Angsuran",
                        value:
                          estimasiAngsuran,
                      },
                    ].map(
                      (item) => (
                        <div
                          key={
                            item.label
                          }
                          className="
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            px-4
                            py-3
                          "
                        >
                          <div
                            className="
                              flex
                              items-center
                              gap-2
                            "
                          >
                            <Calculator
                              size={13}
                              className="text-[var(--primary)]"
                            />

                            <span
                              className="
                                text-[9px]
                                font-bold
                                uppercase
                                tracking-[0.14em]
                                text-[var(--text-soft)]
                              "
                            >
                              {
                                item.label
                              }
                            </span>
                          </div>

                          <p
                            className="
                              mt-2
                              text-sm
                              font-bold
                              text-[var(--fg)]
                            "
                          >
                            {formatRupiah(
                              item.value,
                            )}
                          </p>
                        </div>
                      ),
                    )}

                  </div>
                </div>
              </div>
            )}

            {/* DESCRIPTION */}

            <div>
              <TextAreaInput
                label="Keterangan (opsional)"
                value={
                  keterangan
                }
                onChange={(
                  value,
                ) =>
                  setKeterangan(
                    String(value),
                  )
                }
              />
            </div>

            {/* ACTIONS */}

            <div
              className="
                flex
                flex-col-reverse
                gap-2
                border-t
                border-[var(--border-soft)]
                pt-5
                sm:flex-row
                sm:justify-end
              "
            >
              <ActionButton
                variant="outline"
                onClick={() =>
                  router.back()
                }
              >
                Batal
              </ActionButton>

              <ActionButton
                variant="primary"
                loading={
                  loading
                }
                disabled={
                  !isValid
                }
                onClick={
                  handleSimpan
                }
              >
                Simpan Hutang
              </ActionButton>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}