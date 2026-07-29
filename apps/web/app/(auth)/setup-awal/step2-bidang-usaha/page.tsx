//===================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step2-bidang-usaha\page.tsx
//===================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type BidangUsaha = {
  sector_uuid: string;
  kode?: string;
  nama: string;
  description?: string;

  price?: number;
  final_price?: number;

  pricing?: {
    price?: number;
    final_price?: number;
  };

  pricing_bidang_usaha?: {
    price?: number;
    final_price?: number;
    is_active?: boolean;
  }[];
};

/* =========================
   HELPER HARGA (WAJIB)
========================= */
const getHarga = (b?: BidangUsaha | null): number | null => {
  if (!b) return null;

  if (b.final_price || b.price) {
    return b.final_price ?? b.price ?? null;
  }

  if (b.pricing?.final_price || b.pricing?.price) {
    return b.pricing.final_price ?? b.pricing.price ?? null;
  }

  if (Array.isArray(b.pricing_bidang_usaha)) {
    const active = b.pricing_bidang_usaha.find((p) => p.is_active);
    return active?.final_price ?? active?.price ?? null;
  }

  return null;
};

export default function Step2BidangUsahaPage() {
  const router = useRouter();

  const [bidangList, setBidangList] = useState<BidangUsaha[]>([]);
  const [selectedBidang, setSelectedBidang] = useState<string[]>([]);

  /* ================= LOAD BIDANG + PRICING ================= */
  useEffect(() => {
    let pricingMap: Record<string, any> = {};

    // 1️⃣ Ambil pricing
    fetch(`${API_URL}/system/settings/pricing/bidang`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((pricing) => {
        if (Array.isArray(pricing)) {
          pricing.forEach((p) => {
            pricingMap[p.bidang_usaha_kode] = p;
          });
        }
      })
      .finally(() => {
        // 2️⃣ Ambil bidang usaha & merge pricing
        fetch(`${API_URL}/operations/bidang-usaha`, {
          credentials: "include",
        })
          .then((r) => r.json())
          .then((res) => {
            const list = Array.isArray(res)
              ? res
              : Array.isArray(res?.data)
              ? res.data
              : [];

            const merged = list.map((b: any) => ({
              ...b,
              pricing: pricingMap[b.kode],
            }));

            setBidangList(merged);
          })
          .catch(() => setBidangList([]));
      });
  }, []);

  /* ================= LOGIC ================= */
  const toggleBidang = (id: string) => {
    setSelectedBidang((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const handleNext = () => {
    const prev = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    localStorage.setItem(
      "onboarding_setup",
      JSON.stringify({
        ...prev,
        step2_bidang_usaha: selectedBidang,
      })
    );

    router.push("/setup-awal/step3-unit-usaha");
  };

  /* ================= Load ================= */  

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    if (Array.isArray(saved.step2_bidang_usaha)) {
      setSelectedBidang(saved.step2_bidang_usaha);
    }
  }, []);

  /* ================= UI ================= */
  return (
    <GlassCard className="w-full max-w-4xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">

			{/* BACK */}
			<div className="absolute top-6 left-6">
				<IconAction
					variant="back"
					onClick={() => router.push("/setup-awal/step1-company")}
				/>
			</div>

      <PageHeader
        title="Pilih Bidang Usaha"
        subtitle="Pilih bidang usaha dan lihat estimasi biaya sebelum melanjutkan"
        centered
        className="mb-8"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 flex-1">
        {bidangList.map((b) => {
          const active = selectedBidang.includes(b.sector_uuid);
          const harga = getHarga(b);

          return (
            <button
              key={b.sector_uuid}
              type="button"
              onClick={() => toggleBidang(b.sector_uuid)}
              className={cn(
                "p-4 rounded-2xl border text-left space-y-2 transition",

                // BASE CARD
                "bg-white dark:bg-slate-900",
                "border-gray-200 dark:border-slate-700",
                "hover:bg-gray-50 dark:hover:bg-slate-800",

                // ACTIVE STATE (FIX DARK ISSUE)
                active &&
                  "bg-[var(--brand-primary-soft)] border-[var(--brand-primary)] \
                  dark:bg-[rgba(255,255,255,0.06)] dark:border-[var(--brand-primary)]"
              )}
            >
              <p className="font-semibold">{b.nama}</p>

              {b.description && (
                <p className="text-xs text-[var(--text-muted)] line-clamp-3">
                  {b.description}
                </p>
              )}

              {harga && (
                <p className="text-sm font-semibold text-[var(--brand-primary)]">
                  Rp {harga.toLocaleString("id-ID")}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-8">
        <ActionButton
          className="w-full"
          disabled={selectedBidang.length === 0}
          onClick={handleNext}
        >
          Lanjut ke Pengaturan Unit →
        </ActionButton>
      </div>
    </GlassCard>
  );
}
