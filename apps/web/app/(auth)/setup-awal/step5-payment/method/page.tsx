//=====================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step5-payment\method\page.tsx
//=====================================================================================

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= TYPE ================= */
type BankAccount = {
  id: string;
  accountCode: string;
  accountName: string;
  bankName?: string;
  bankLogo?: string | null;
  isActive: boolean;
  accountType: string;
};

/* ================= UTIL ================= */
const rupiah = (v: number) =>
  `Rp ${v.toLocaleString("id-ID")}`;

export default function PaymentMethodPage() {
  const router = useRouter();

  const setupType = JSON.parse(
    localStorage.getItem("onboarding_setup") || "{}"
  )?.setup_type;

  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const [paymentMethod, setPaymentMethod] =
    useState<"QRIS" | "BANK" | null>(null);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  const [total, setTotal] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  /* ================= LOAD TOTAL ================= */
  useEffect(() => {
    const loadTotal = () => {
      const data = JSON.parse(
        localStorage.getItem("onboarding_setup") || "{}"
      );

      // Prioritas 1: Total dari step4_pricing (company flow)
      if (data?.step4_pricing?.total) {
        setTotal(Number(data.step4_pricing.total));
        return;
      }

      // Prioritas 2: Fetch dari API (organizer / fallback)
      const loadFromAPI = async () => {
        try {
          const res = await fetch(
            `${API_URL}/system/setup-awal/pricing`,
            { credentials: "include" }
          );
          const pricing = await res.json();

          if (Array.isArray(pricing)) {
            // Untuk organizer: cari EO pricing
            const eo = pricing.find(
              (p: any) =>
                p.bidang_usaha_kode === "EO" ||
                p.bidang_usaha_kode === "EVENT_ORGANIZER"
            );
            setTotal(Number(eo?.final_price || eo?.price || 0));
          }
        } catch {
          setTotal(0);
        }
      };

      loadFromAPI();
    };

    loadTotal();
  }, []);

  /* ================= LOAD BANK ================= */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${API_URL}/system/settings/system-accounts`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await res.json();
        const activeBanks = (Array.isArray(data) ? data : []).filter(
          (b) => b.accountType === "BANK" && b.isActive === true
        );

        setBanks(activeBanks);
      } catch {
        setBanks([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /* ================= SUBMIT SETUP-AWAL================= */
  const submitSetupAwal = async () => {
    const data = JSON.parse(localStorage.getItem("onboarding_setup") || "{}");

    // ================= COMPANY FLOW =================
    if (setupType !== "organizer") {
      if (!data.step1_company || !data.step3_units || !data.step4_pricing) {
        throw new Error("Data setup awal belum lengkap");
      }

      await fetch(`${API_URL}/system/setup-awal/start`, {
        method: "POST",
        credentials: "include",
      });

      const formData = new FormData();

      formData.append("company", JSON.stringify({
        nama_perusahaan: data.step1_company.companyName || data.step1_company.nama_perusahaan,
        bentuk_usaha: data.step1_company.companyType || data.step1_company.bentuk_usaha,
        alamat: data.step1_company.address || data.step1_company.alamat,
        npwp: data.step1_company.npwp || "",
        nib: data.step1_company.nib || "",
      }));

      formData.append("unit_usaha", JSON.stringify(data.step3_units));
      formData.append("pricing", JSON.stringify(data.step4_pricing));
      formData.append("payment_meta", JSON.stringify({
        method: paymentMethod,
        bank: selectedBank,
      }));

      const res = await fetch(`${API_URL}/system/setup-awal/submit`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Gagal submit setup company");
      }
    }

    // ================= ORGANIZER FLOW =================
    if (setupType === "organizer") {
      const res = await fetch(`${API_URL}/system/setup-awal/submit-organizer`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_meta: { method: paymentMethod, bank: selectedBank },
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Gagal submit setup organizer");
      }
    }
  };

  /* ================= ACTION ================= */
  const submitPayment = async () => {
    try {
      setSubmitting(true);

      // 🔑 INI KUNCI UTAMA
      await submitSetupAwal();

      if (paymentMethod === "QRIS") {
        router.push(
          `/setup-awal/step5-payment/qris?total=${total}`
        );
      }

      if (paymentMethod === "BANK" && selectedBank) {
        router.push(
          `/setup-awal/step5-payment/va?bank=${selectedBank}&total=${total}`
        );
      }
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= UI ================= */
  return (
    <GlassCard className="w-full max-w-4xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">
      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() => router.back()}
        />
      </div>

      <PageHeader
        title="Pilih Metode Pembayaran"
        subtitle="Selesaikan pembayaran untuk mengaktifkan dashboard premium Anda"
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-8">

        {/* TOTAL */}
        <div
          className="
          p-2 rounded-xl text-center transition border
          bg-[var(--brand-primary-soft)]
          border-[var(--brand-primary)]

          dark:bg-[rgba(57,255,20,0.07)]
          dark:border-[rgba(57,255,20,0.25)]
          dark:shadow-[0_0_0_1px_rgba(57,255,20,0.08)]
          "
        >
          <p className="text-sm text-[var(--text-muted)]">
            Total Pembayaran
          </p>
          <p className="text-3xl font-extrabold mt-2">
            {rupiah(total)}
          </p>
        </div>

        {/* QRIS */}
        <section className="space-y-4">
          <p className="font-semibold text-lg">
            Pembayaran Cepat (Direkomendasikan)
          </p>

          <button
            onClick={() => {
              setPaymentMethod("QRIS");
              setSelectedBank(null);
            }}
            className={cn(
              "w-full flex items-center gap-4 p-4 rounded-2xl transition border",
              paymentMethod === "QRIS"
                ? "bg-yellow-400/20 border-yellow-400 dark:border-[rgba(57,255,20,0.35)]"
                : "border-gray-200 dark:border-[rgba(57,255,20,0.18)] hover:bg-yellow-400/10 dark:hover:bg-[rgba(57,255,20,0.08)]"
            )}
          >
            <img
              src="/sponsor/qris.png"
              className="w-16 h-16 object-contain"
            />
            <div className="text-left">
              <p className="text-xl font-bold">QRIS</p>
              <p className="text-sm text-[var(--text-muted)]">
                Scan & bayar via semua e-Wallet
              </p>
            </div>
          </button>
        </section>

        {/* BANK */}
        <section className="space-y-4">
          <p className="font-semibold text-lg">
            Transfer Bank (Virtual Account)
          </p>

          {loading && (
            <p className="text-sm text-[var(--text-muted)]">
              Memuat daftar bank...
            </p>
          )}

          {!loading && banks.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">
              Tidak ada bank yang tersedia.
            </p>
          )}

          <div className="space-y-3">
            {banks.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setPaymentMethod("BANK");
                  setSelectedBank(b.accountCode);
                }}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-2xl transition border",

                  selectedBank === b.accountCode
                    ? `
                      bg-[var(--brand-primary-soft)]
                      border-[var(--brand-primary)]
                      dark:bg-[rgba(57,255,20,0.08)]
                      dark:border-[rgba(57,255,20,0.35)]
                      dark:shadow-[0_0_0_1px_rgba(57,255,20,0.10)]
                      `
                    : `
                      bg-white
                      dark:bg-slate-900/80
                      border-gray-200
                      dark:border-[rgba(57,255,20,0.18)]
                      hover:bg-[var(--brand-primary-soft)]
                      dark:hover:bg-[rgba(57,255,20,0.07)]
                      `
                )}
              >
                {b.bankLogo && (
                  <img
                    src={
                      b.bankLogo.startsWith("http")
                        ? b.bankLogo
                        : `${API_URL.replace("/api", "")}${b.bankLogo}`
                    }
                    className="w-12 h-12 object-contain"
                  />
                )}
                <div className="text-left">
                  <p className="font-semibold text-lg">
                    {b.bankName || b.accountName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Virtual Account Otomatis
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

      </div>

      {/* ACTION */}
      <div className="pt-8">
        <ActionButton
          className="w-full"
          disabled={
            submitting ||
            !paymentMethod ||
            (paymentMethod === "BANK" && !selectedBank)
          }
          onClick={submitPayment}
        >
          {submitting
            ? "Memproses..."
            : paymentMethod === "QRIS"
            ? "Buat QRIS Pembayaran →"
            : "Buat Virtual Account →"}
        </ActionButton>
      </div>
    </GlassCard>
  );
}
