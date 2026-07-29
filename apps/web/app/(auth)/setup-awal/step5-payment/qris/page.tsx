//===================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step5-payment\qris\page.tsx
//===================================================================================

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function PaymentQRISPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const total = Number(searchParams.get("total") || 0);

  const [qrisImage, setQrisImage] = useState<string | null>(null);
  const [loadingQR, setLoadingQR] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  /* ============================================================
     FETCH QRIS IMAGE
  ============================================================ */
  const loadQRIS = async () => {
    try {
      setLoadingQR(true);
      const res = await fetch(`${BASE_URL}/payment/qris/create`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ total }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();
      if (data?.qris_url) {
        setQrisImage(data.qris_url);
      }
    } catch (err) {
      console.error("Error create QRIS:", err);
    } finally {
      setLoadingQR(false);
    }
  };

  useEffect(() => {
    loadQRIS();
  }, []);

  /* ============================================================
     CHECK PAYMENT STATUS
  ============================================================ */
  const checkStatus = async () => {
    try {
      setCheckingStatus(true);
      const res = await fetch(`${BASE_URL}/payment/qris/status`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();

      if (data?.paid) {
        router.replace("/setup-awal/waiting-approval");
      }
    } catch (err) {
      console.error("Error check status:", err);
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    const t = setInterval(() => checkStatus(), 10000);
    return () => clearInterval(t);
  }, []);

  /* ============================================================
     UI
  ============================================================ */
  return (
    <GlassCard className="w-full max-w-3xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col relative">

      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() =>
            router.push("/setup-awal/step5-payment/method")
          }
        />
      </div>

      <PageHeader
        title="Pembayaran QRIS"
        subtitle="Scan QR berikut menggunakan e-Wallet atau mobile banking Anda"
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-8">

        {/* TOTAL */}
        <div
          className="
            mx-auto max-w-sm
            p-4 rounded-xl text-center
            bg-[var(--brand-primary-soft)]
            border border-[var(--brand-primary)]
          "
        >
          <p className="text-sm text-[var(--text-muted)]">
            Total Pembayaran
          </p>
          <p className="text-2xl font-bold mt-1">
            Rp {total.toLocaleString("id-ID")}
            <span className="text-sm font-normal text-[var(--text-muted)]">
              {" "} / tahun
            </span>
          </p>
        </div>

        {/* QR IMAGE */}
        <div className="flex justify-center">
          {qrisImage ? (
            <img
              src={qrisImage}
              alt="QRIS Code"
              className="
                w-64 h-64
                bg-white p-4 rounded-2xl
                shadow-xl
              "
            />
          ) : (
            <div
              className="
                w-64 h-64
                flex items-center justify-center
                rounded-2xl border
                text-sm text-[var(--text-muted)]
              "
            >
              {loadingQR ? "Membuat QRIS..." : "QRIS tidak tersedia"}
            </div>
          )}
        </div>

        {/* ACTION */}
        <div className="space-y-3 max-w-sm mx-auto">

          <ActionButton
            variant="secondary"
            className="w-full"
            loading={loadingQR}
            onClick={loadQRIS}
          >
            Refresh QRIS
          </ActionButton>

          <ActionButton
            className="w-full"
            loading={checkingStatus}
            onClick={checkStatus}
          >
            Cek Status Pembayaran
          </ActionButton>

        </div>

        <p className="text-center text-xs text-[var(--text-muted)]">
          Sistem akan memeriksa pembayaran otomatis setiap ±10 detik
        </p>

      </div>

    </GlassCard>
  );
}
