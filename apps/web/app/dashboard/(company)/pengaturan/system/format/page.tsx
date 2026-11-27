//===================================================================
// apps\web\app\dashboard\(company)\pengaturan\system\format\page.tsx
//===================================================================

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Hash, ArrowLeft } from "lucide-react";
import { useSystemFormat } from "@/hooks/useSystemFormat";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import FormSection from "@/components/ui/forms/FormSection";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StatusPill from "@/components/ui/common/StatusPill";

export default function FormatSettingsPage() {
  const { refresh } = useSystemFormat();

  /* ================= STATE ================= */

  const [thousandSeparator, setThousandSeparator] = useState(".");
  const [decimalSeparator, setDecimalSeparator] = useState(",");
  const [decimalDigits, setDecimalDigits] = useState("2");

  const [currencySymbol, setCurrencySymbol] = useState("Rp");
  const [currencyPosition, setCurrencyPosition] = useState("before");
  const [currencySpace, setCurrencySpace] = useState(true);

  const [percentDigits, setPercentDigits] = useState("2");
  const [loading, setLoading] = useState(false);

  /* ================= LOAD ================= */

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/pengaturan/system/format", {
          credentials: "include",
        });

        const data = await res.json();

        setThousandSeparator(data.thousand_separator);
        setDecimalSeparator(data.decimal_separator);
        setDecimalDigits(String(data.decimal_digits));
        setCurrencySymbol(data.currency_symbol);
        setCurrencyPosition(data.currency_position);
        setCurrencySpace(data.currency_space);
        setPercentDigits(String(data.percent_decimal));
      } catch (err) {
        console.error("Gagal load format settings", err);
      }
    }

    load();
  }, []);

  /* ================= SAVE ================= */

  async function handleSave() {
    setLoading(true);

    try {
      const res = await fetch("/api/pengaturan/system/format", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({
          thousand_separator: thousandSeparator,
          decimal_separator: decimalSeparator,
          decimal_digits: Number(decimalDigits),
          currency_symbol: currencySymbol,
          currency_position: currencyPosition,
          currency_space: currencySpace,
          percent_decimal: Number(percentDigits),
        }),
      });

      if (!res.ok) {
        alert("Gagal menyimpan pengaturan");
        return;
      }

      await res.json();
      await refresh();

      alert("Pengaturan berhasil disimpan!");

    } catch {
      alert("Terjadi kesalahan saat menyimpan");
    } finally {
      setLoading(false);
    }
  }

  /* ================= PREVIEW ================= */

  const previewNumber = () => {
    let sample = (1234567.89).toFixed(Number(decimalDigits));
    let [intP, decP] = sample.split(".");

    if (thousandSeparator === ".")
      intP = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    if (thousandSeparator === ",")
      intP = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    if (thousandSeparator === "space")
      intP = intP.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

    return decP ? `${intP}${decimalSeparator}${decP}` : intP;
  };

  const previewCurrency = () => {
    const number = "1.234.567,00";
    const s = currencySpace ? " " : "";

    return currencyPosition === "before"
      ? `${currencySymbol}${s}${number}`
      : `${number}${s}${currencySymbol}`;
  };

  const previewPercent = () => {
    let v = 10.25.toFixed(Number(percentDigits));
    return v.replace(".", decimalSeparator) + "%";
  };

  return (
    <div className="w-full px-4 pb-28 space-y-8">

      {/* ================= HEADER ================= */}

      <PageHeader
        title="Format Angka & Mata Uang"
        subtitle="Atur format numerik dan keuangan sistem"
        icon={<Hash size={18} />}
        gradient
        actions={
          <Link href="/dashboard/pengaturan/system">
            <ActionButton variant="outline" icon={ArrowLeft}>
              Kembali
            </ActionButton>
          </Link>
        }
      />

      {/* ================= CONTENT ================= */}

      <GlassCard className="p-0 overflow-hidden">

        <div className="p-6 space-y-10">

          {/* ================= FORMAT ANGKA ================= */}

          <FormSection title="Format Angka">

            <SearchableSelect
              label="Pemisah Ribuan"
              value={thousandSeparator}
              onChange={(v) => setThousandSeparator(String(v))}                     
              options={[
                { value: ".", label: "Titik (1.000.000)" },
                { value: ",", label: "Koma (1,000,000)" },
                { value: "space", label: "Spasi (1 000 000)" },
                { value: "none", label: "Tanpa Pemisah" },
              ]}
            />

            <SearchableSelect
              label="Pemisah Desimal"
              value={decimalSeparator}
              onChange={(v) => setDecimalSeparator(String(v))}                      
              options={[
                { value: ",", label: "Koma (0,50)" },
                { value: ".", label: "Titik (0.50)" },
              ]}
            />

            <SearchableSelect
              label="Jumlah Digit Desimal"
              value={decimalDigits}
              onChange={(v) => setDecimalDigits(String(v))}                   
              options={[
                { value: "0", label: "0 Digit" },
                { value: "1", label: "1 Digit" },
                { value: "2", label: "2 Digit (Default)" },
                { value: "3", label: "3 Digit" },
                { value: "4", label: "4 Digit" },
              ]}
            />

          </FormSection>

          {/* ================= FORMAT MATA UANG ================= */}

          <FormSection title="Format Mata Uang">

            <TextInput
              label="Simbol Mata Uang"
              value={currencySymbol}
              onChange={setCurrencySymbol}
            />

            <SearchableSelect
              label="Posisi Simbol"
              value={currencyPosition}
              onChange={(v) => setCurrencyPosition(String(v))}                 
              options={[
                { value: "before", label: "Di Depan (Rp 1.000)" },
                { value: "after", label: "Di Belakang (1.000 Rp)" },
              ]}
            />

            <div className="flex items-center justify-between rounded-xl border border-gray-200/60 dark:border-white/10 px-4 py-3 bg-white/60 dark:bg-white/[0.04]">

              <div className="space-y-0.5">
                <p className="font-medium text-sm text-gray-800 dark:text-gray-100">
                  Spasi Setelah Simbol
                </p>

                <p className="text-xs text-gray-500">
                  Tambahkan spasi antara simbol dan angka
                </p>
              </div>

              <div className="flex items-center gap-3">

                <StatusPill color={currencySpace ? "emerald" : "gray"}>
                  {currencySpace ? "Aktif" : "Nonaktif"}
                </StatusPill>

                <CheckboxFilterItem
                  checked={currencySpace}
                  onChange={setCurrencySpace}
                  label=""
                />

              </div>

            </div>

          </FormSection>

          {/* ================= FORMAT PERSENTASE ================= */}

          <FormSection title="Format Persentase">

            <SearchableSelect
              label="Digit Desimal Persentase"
              value={percentDigits}
              onChange={(v) => setPercentDigits(String(v))}                  
              options={[
                { value: "0", label: "0 Digit" },
                { value: "1", label: "1 Digit" },
                { value: "2", label: "2 Digit (Default)" },
                { value: "3", label: "3 Digit" },
              ]}
            />

          </FormSection>

          {/* ================= PREVIEW ================= */}

          <FormSection title="Preview">

            <div className="p-4 rounded-xl bg-white/70 dark:bg-white/10 border text-sm space-y-2">
              <p><strong>Angka:</strong> {previewNumber()}</p>
              <p><strong>Mata Uang:</strong> {previewCurrency()}</p>
              <p><strong>Persentase:</strong> {previewPercent()}</p>
            </div>

          </FormSection>

        </div>

        {/* ================= FOOTER ================= */}

        <div className="px-6 py-4 border-t border-gray-200/60 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] flex justify-between items-center">

          <Link href="/dashboard/pengaturan/system">
            <ActionButton variant="secondary">
              Batal
            </ActionButton>
          </Link>

          <ActionButton
            variant="primary"
            disabled={loading}
            onClick={handleSave}
          >
            {loading ? "Menyimpan..." : "Simpan Pengaturan"}
          </ActionButton>

        </div>

      </GlassCard>

    </div>
  );
}
