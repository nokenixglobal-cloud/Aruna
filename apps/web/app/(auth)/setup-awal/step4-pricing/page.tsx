//==============================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step4-pricing\page.tsx
//==============================================================================
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= UTIL ================= */
const rupiah = (v: number) =>
  `Rp ${v.toLocaleString("id-ID")}`;

export default function Step4PricingPage() {
  const router = useRouter();

  /* ================= STATE ================= */
  const [pricingMap, setPricingMap] = useState<Record<string, any>>({});
  const [bidangList, setBidangList] = useState<any[]>([]);
  const [selectedBidang, setSelectedBidang] = useState<string[]>([]);
  const [unitMap, setUnitMap] = useState<Record<string, any[]>>({});
  const [mounted, setMounted] = useState(false);
  const searchParams = useSearchParams();
  const onboardingType = searchParams.get("type");
  const isEO = onboardingType === "organizer";

  /* ================= LOGIN CHECK ================= */
  useEffect(() => {
    fetch(`${API_URL}/auth/check`, { credentials: "include" })
      .then((res) => {
        if (res.status === 401) router.replace("/login");
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  /* ================= LOAD SESSION STEP SEBELUMNYA ================= */
  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    const bidang = saved.step2_bidang_usaha || [];
    const units = saved.step3_units || {};

    if (bidang.length === 0) {
      router.replace("/setup-awal/step3-unit-usaha");
      return;
    }

    setSelectedBidang(bidang);
    setUnitMap(units);
    setMounted(true);
  }, [router]);

  /* ================= LOAD PRICING ================= */
  useEffect(() => {
    fetch(`${API_URL}/system/settings/pricing/bidang`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => {
        if (!Array.isArray(res)) return;

        const map: Record<string, any> = {};
        res.forEach((p) => {
          map[p.bidang_usaha_kode] = p;
        });

        setPricingMap(map);
      });
  }, []);

  /* ================= LOAD BIDANG USAHA ================= */
  useEffect(() => {
    fetch(`${API_URL}/operations/bidang-usaha`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];

        const finalList = isEO
          ? list.filter((b: any) => b.kode === "EO")
          : list;

        setBidangList(finalList);
      });
  }, []);

  /* ================= CALCULATION ================= */
  const rows = useMemo(() => {

    const effectiveBidang = isEO
      ? bidangList
          .filter((b: any) => b.kode === "EO")
          .map((b: any) => b.sector_uuid)
      : selectedBidang;

    return effectiveBidang.map((id) => {

      const bidang = bidangList.find(
        (b) => b.sector_uuid === id
      );

      const unitCount = isEO ? 1 : unitMap[id]?.length || 0;

      const pricing =
        (bidang && pricingMap[bidang.kode]) || {
          final_price: 0,
          price: 0,
          discount_rp: 0,
          discount_pct: 0,
        };

      const pricePerUnit =
        pricing.final_price || pricing.price || 0;

      return {
        id,
        nama: bidang?.nama || "Bidang Usaha",
        unitCount,
        price_per_unit: pricePerUnit,
        discount_rp: pricing.discount_rp || 0,
        discount_pct: pricing.discount_pct || 0,
        subtotal: pricePerUnit * unitCount,
      };
    });
  }, [selectedBidang, bidangList, pricingMap, unitMap]);

  const totalPrice = rows.reduce(
    (sum, r: any) => sum + r.subtotal,
    0
  );

  /* ================= ACTION ================= */
  const handleNext = () => {
    const prev = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    localStorage.setItem(
      "onboarding_setup",
      JSON.stringify({
        ...prev,
        step4_pricing: {
          detail: rows,
          total: totalPrice,
        },
      })
    );

    router.push("/setup-awal/step5-payment");
  };

  if (!mounted) return null;

  /* ================= UI ================= */
  return (
    <GlassCard className="w-full max-w-4xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">

      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() => router.push("/setup-awal/step3-unit-usaha")}
        />
      </div>
      
      <PageHeader
        title="Ringkasan & Biaya Layanan"
        subtitle="Biaya dihitung berdasarkan jumlah unit usaha per bidang"
        centered
        className="mb-8"
      />

      <div className="flex-1 space-y-6">

        {/* INFO */}
        <div
          className="
          p-4 rounded-2xl text-sm transition border
          bg-[var(--brand-primary-soft)]
          border-[var(--brand-primary)]
          dark:bg-[rgba(57,255,20,0.06)]
          dark:border-[rgba(57,255,20,0.18)]
          dark:text-slate-200
        "
        >
          💼 Biaya bersifat <strong>tahunan</strong>.  
          Perhitungan = <strong>jumlah unit × harga bidang</strong>.
        </div>

        {/* PRICING LIST */}
        <div className="space-y-3">
          {rows.map((r: any) => (
            <div
              key={r.id}
              className="
              grid grid-cols-[1fr_auto]
              gap-4 p-4 rounded-xl transition border
              bg-white dark:bg-slate-900
              border-gray-200
              dark:border-[rgba(255,255,255,0.08)]
              "

            >
              <div>
                <p className="font-semibold">{r.nama}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {r.unitCount} unit × {rupiah(r.price_per_unit)}
                  {r.discount_rp > 0 && (
                    <> • Diskon {r.discount_pct}%</>
                  )}
                </p>
              </div>

              <p className="font-bold text-[var(--brand-primary)]">
                {rupiah(r.subtotal)}
              </p>
            </div>
          ))}
        </div>

        {/* TOTAL */}
        <div
          className="
            p-6 rounded-2xl
            bg-[var(--brand-primary-soft)]
            border border-[var(--brand-primary)]
            text-center
          "
        >
          <p className="text-sm text-[var(--text-muted)]">
            Total Biaya Tahunan
          </p>
          <p className="text-3xl font-extrabold mt-2">
            {rupiah(totalPrice)}
          </p>
        </div>

      </div>

      {/* ACTION */}
      <div className="pt-8 flex gap-4">
        <ActionButton
          variant="secondary"
          className="w-full"
          onClick={handleNext}
        >
          Lanjut ke Pembayaran →
        </ActionButton>
      </div>

    </GlassCard>
  );
}
