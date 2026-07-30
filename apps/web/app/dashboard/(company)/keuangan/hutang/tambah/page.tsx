//===============================================================
// apps\web\app\dashboard\(company)\keuangan\hutang\tambah\page.tsx
//===============================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CreditCardIcon } from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";

/* ================= TYPES ================= */

type HutangKategori =
  | "PINJAMAN_BANK"
  | "SUPPLIER"
  | "SEWA"
  | "LAINNYA";

type SkemaAngsuran = "BULANAN" | "TRIWULAN" | "TAHUNAN";

/* ================= PAGE ================= */

export default function TambahHutangPage() {
  const router = useRouter();

  /* ================= STATE ================= */

  const [loading, setLoading] = useState(false);

  const [tanggal, setTanggal] = useState("");
  const [jatuhTempo, setJatuhTempo] = useState("");
  const [kategori, setKategori] =
    useState<HutangKategori>("PINJAMAN_BANK");

  const [kreditur, setKreditur] = useState("");

  const [nilai, setNilai] = useState(0);
  const [nilaiDisplay, setNilaiDisplay] = useState("");

  const [keterangan, setKeterangan] = useState("");
	const [akunKasId, setAkunKasId] = useState("");
	const [akunKasOptions, setAkunKasOptions] = useState<
		{ label: string; value: string }[]
	>([]);


  /* ===== KHUSUS PINJAMAN BANK ===== */

  const [tenor, setTenor] = useState<number>(0); // bulan
  const [bunga, setBunga] = useState<number>(0); // %
  const [skemaAngsuran, setSkemaAngsuran] =
    useState<SkemaAngsuran>("BULANAN");

  /* ================= DERIVED ================= */

  const totalBunga = useMemo(() => {
    if (kategori !== "PINJAMAN_BANK") return 0;
    return (nilai * bunga * tenor) / 1200;
  }, [nilai, bunga, tenor, kategori]);

  const totalHutang = nilai + totalBunga;

  const estimasiAngsuran = useMemo(() => {
    if (
      kategori !== "PINJAMAN_BANK" ||
      tenor <= 0
    )
      return 0;

    let pembagi = tenor;
    if (skemaAngsuran === "TRIWULAN")
      pembagi = tenor / 3;
    if (skemaAngsuran === "TAHUNAN")
      pembagi = tenor / 12;

    return totalHutang / pembagi;
  }, [
    kategori,
    tenor,
    totalHutang,
    skemaAngsuran,
  ]);

  /* ================= VALIDATION ================= */

  const isValid =
    tanggal &&
    kreditur &&
    nilai > 0 &&
    kategori &&
    akunKasId &&
    (kategori !== "PINJAMAN_BANK" ||
      (tenor > 0 && bunga >= 0));

  /* ================= SAVE ================= */

  const handleSimpan = async () => {
    if (!isValid) return;

    setLoading(true);
    try {
				await axios.post("/company/accounting/liabilities", {
					transaction_date: tanggal,
					due_date:
						kategori === "PINJAMAN_BANK"
							? undefined
							: jatuhTempo,

					category: kategori,
					creditor_name: kreditur,

					amount: nilai, // ← sesuai DTO BE
					cash_account_id: akunKasId,

					description: keterangan || undefined,

					loan_detail:
						kategori === "PINJAMAN_BANK"
							? {
									tenor_month: tenor,
									interest_percent: bunga,
									scheme: skemaAngsuran,
									total_interest: totalBunga,
									total_debt: totalHutang,
									installment_estimate: estimasiAngsuran,
								}
							: undefined,
				});
      router.push("/dashboard/keuangan/hutang");
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  axios
    .get("/company/accounting/accounts")
    .then((res) => {
      const options = res.data
        .filter(
          (a: any) =>
            a.accountType === "CASH" ||
            a.accountType === "BANK"
        )
        .map((a: any) => ({
          label: a.accountName,
          value: a.id,
        }));

      setAkunKasOptions(options);
    });
}, []);


  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Tambah Hutang / Pinjaman"
        subtitle="Pencatatan kewajiban perusahaan"
        icon={<CreditCardIcon size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="rounded-xl border p-6 space-y-6 bg-white dark:bg-black/20">
        <div className="grid md:grid-cols-2 gap-4">
          <DatePicker
            label="Tanggal Transaksi"
            value={tanggal}
            onChange={(v) => setTanggal(v ?? "")}
          />

          {kategori !== "PINJAMAN_BANK" && (
            <DatePicker
              label="Jatuh Tempo"
              value={jatuhTempo}
              onChange={(v) =>
                setJatuhTempo(v ?? "")
              }
            />
          )}

          <SelectDropdown
            label="Kategori Hutang"
            value={kategori}
            options={[
              {
                label: "Pinjaman Bank",
                value: "PINJAMAN_BANK",
              },
              {
                label: "Hutang Supplier",
                value: "SUPPLIER",
              },
              { label: "Sewa", value: "SEWA" },
              {
                label: "Hutang Lainnya",
                value: "LAINNYA",
              },
            ]}
            onChange={(v) =>
              setKategori(v as HutangKategori)
            }
          />

          <TextInput
            label="Nama Kreditur"
            value={kreditur}
            onChange={(v) =>
              setKreditur(String(v))
            }
          />

<SelectDropdown
  label="Rekening / Kas Tujuan"
  value={akunKasId}
  options={akunKasOptions}
  onChange={(v) => setAkunKasId(String(v))}
/>


          <TextInput
            label="Nilai Hutang"
            prefix="Rp"
            value={nilaiDisplay}
            onChange={(val) => {
              const raw = String(val).replace(
                /\D/g,
                ""
              );
              const num = Number(raw);
              setNilai(num);
              setNilaiDisplay(
                num
                  ? num.toLocaleString("id-ID")
                  : ""
              );
            }}
          />
        </div>

        {/* ================= PINJAMAN BANK ================= */}

        {kategori === "PINJAMAN_BANK" && (
          <div className="rounded-lg border p-4 space-y-4 bg-slate-50 dark:bg-black/30">
            <div className="grid md:grid-cols-3 gap-4">
              <TextInput
                label="Tenor (bulan)"
                type="number"
                value={tenor}
                onChange={(v) =>
                  setTenor(Number(v))
                }
              />

              <TextInput
                label="Bunga (% / tahun)"
                type="number"
                value={bunga}
                onChange={(v) =>
                  setBunga(Number(v))
                }
              />

              <SelectDropdown
                label="Skema Angsuran"
                value={skemaAngsuran}
                options={[
                  {
                    label: "Bulanan",
                    value: "BULANAN",
                  },
                  {
                    label: "Triwulan",
                    value: "TRIWULAN",
                  },
                  {
                    label: "Tahunan",
                    value: "TAHUNAN",
                  },
                ]}
                onChange={(v) =>
                  setSkemaAngsuran(
                    v as SkemaAngsuran
                  )
                }
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-slate-500">
                  Total Bunga
                </div>
                <div className="font-semibold">
                  Rp{" "}
                  {totalBunga.toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>

              <div>
                <div className="text-slate-500">
                  Total Hutang
                </div>
                <div className="font-semibold">
                  Rp{" "}
                  {totalHutang.toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>

              <div>
                <div className="text-slate-500">
                  Estimasi Angsuran
                </div>
                <div className="font-semibold">
                  Rp{" "}
                  {estimasiAngsuran.toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <TextAreaInput
          label="Keterangan (opsional)"
          value={keterangan}
          onChange={(v) =>
            setKeterangan(String(v))
          }
        />

        <div className="flex gap-2 pt-4">
          <ActionButton
            variant="outline"
            onClick={() => router.back()}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            loading={loading}
            disabled={!isValid}
            onClick={handleSimpan}
          >
            Simpan Hutang
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
