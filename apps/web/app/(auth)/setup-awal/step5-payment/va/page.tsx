// ================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step5-payment\va\page.tsx
// ================================================================================

"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

function PaymentVAInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const API_URL = process.env.NEXT_PUBLIC_API_URL!;

  const [va, setVA] = useState("");
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const bank = (searchParams.get("bank") || "bni").toLowerCase();
  const bankLogo = `/banks/${bank}-logo.png`;

  /* ================= AMBIL TOTAL DARI QUERY ================= */
  useEffect(() => {
    const totalFromQuery = Number(searchParams.get("total") || 0);
    if (totalFromQuery > 0) {
      setAmount(totalFromQuery);
    }
  }, [searchParams]);

  /* ================= GET VA ================= */
  useEffect(() => {
    const getVA = async () => {
      try {
        const res = await fetch(`${API_URL}/system/billing/va`, {
          method: "GET",
          credentials: "include",
        });

        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        const data = await res.json();
        setVA(data?.vaNumber || "-");

        const totalFromQuery = Number(searchParams.get("total") || 0);
        if (totalFromQuery === 0) {
          setAmount(data?.total || 0);
        }
      } catch (err) {
        console.error("Error Fetch VA:", err);
      }
    };

    getVA();
  }, [API_URL, router, searchParams]);

  /* ================= POLLING STATUS ================= */
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/system/billing/va/status`, {
          credentials: "include",
        });

        if (res.status === 401) return;

        const data = await res.json();
        if (data?.paid) {
          router.replace("/setup-awal/waiting-approval");
        }
      } catch {}
    }, 5000);

    return () => clearInterval(interval);
  }, [API_URL, router]);

  /* ================= COPY VA ================= */
  const copyVA = () => {
    navigator.clipboard.writeText(va);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  /* ================= KONFIRMASI MANUAL ================= */
  const handlePaid = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/system/billing/va/confirm`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || "Gagal konfirmasi pembayaran");
        return;
      }

      router.replace("/setup-awal/waiting-approval");
    } catch {
      alert("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <GlassCard className="w-full max-w-3xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">

      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() => router.back()}
        />
      </div>
      
      <PageHeader
        title="Pembayaran Virtual Account"
        subtitle={`Transfer melalui ${bank.toUpperCase()} untuk aktivasi dashboard premium`}
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-6">

        {/* BANK INFO */}
        <div className="flex items-center gap-4">
          <img
            src={bankLogo}
            className="w-14 h-14 object-contain"
          />
          <div>
            <p className="text-sm text-[var(--text-muted)]">
              Virtual Account Bank
            </p>
            <p className="font-semibold text-lg">
              {bank.toUpperCase()}
            </p>
          </div>
        </div>

        {/* VA BOX */}
        <div
          className="
            p-5 rounded-2xl
            bg-[var(--brand-primary-soft)]
            border border-[var(--brand-primary)]
          "
        >
          <p className="text-sm font-semibold">
            Nomor Virtual Account
          </p>

          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="font-mono text-2xl font-bold tracking-wider">
              {va || "-"}
            </span>

            <button
              onClick={copyVA}
              className="
                px-4 py-2 rounded-xl
                bg-[var(--brand-primary)]
                text-white text-sm
              "
            >
              {copied ? "Disalin" : "Salin"}
            </button>
          </div>

          <div className="mt-5">
            <p className="text-sm text-[var(--text-muted)]">
              Jumlah Pembayaran
            </p>
            <p className="text-3xl font-extrabold mt-1">
              Rp {amount.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        {/* INSTRUCTION */}
        <div className="border rounded-2xl p-5 space-y-2">
          <p className="font-semibold">Petunjuk Pembayaran</p>
          <ul className="text-sm text-[var(--text-muted)] space-y-1">
            <li>• Masuk ke m-banking / ATM bank terkait</li>
            <li>• Pilih menu Virtual Account</li>
            <li>• Masukkan nomor VA di atas</li>
            <li>• Pastikan nominal sesuai</li>
            <li>• Selesaikan pembayaran</li>
          </ul>
        </div>

        <p className="text-xs text-center text-[var(--text-muted)]">
          Sistem akan memeriksa pembayaran otomatis setiap 5 detik
        </p>

      </div>

      {/* ACTION */}
      <div className="pt-8 flex gap-4">

        <ActionButton
          variant="secondary"
          className="w-full"
          loading={loading}
          onClick={handlePaid}
        >
          Saya Sudah Bayar
        </ActionButton>
      </div>

    </GlassCard>
  );
}

export default function PaymentVA() {
  return (
    <Suspense fallback={<div className="p-10">Loading...</div>}>
      <PaymentVAInner />
    </Suspense>
  );
}
