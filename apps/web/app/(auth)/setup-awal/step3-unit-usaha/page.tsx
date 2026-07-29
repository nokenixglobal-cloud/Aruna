//=================================================================================
// D:\aruna\apps\web\app\(public)\(onboarding)\setup-awal\step3-unit-usaha\page.tsx
//=================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= TYPES ================= */
type UnitForm = {
  nama_unit: string;
  alamat_unit: string;
};

type BidangUsaha = {
  sector_uuid: string;
  nama: string;
};

export default function Step3UnitUsahaPage() {
  const router = useRouter();

  const [selectedBidang, setSelectedBidang] = useState<string[]>([]);
  const [bidangMap, setBidangMap] = useState<Record<string, BidangUsaha>>({});
  const [unitDetails, setUnitDetails] = useState<
    Record<string, UnitForm[]>
  >({});

  /* ================= LOAD SESSION ================= */
  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    const parsed: string[] = saved.step2_bidang_usaha || [];

    if (parsed.length === 0) {
      router.replace("/setup-awal/step2-bidang-usaha");
      return;
    }

    setSelectedBidang(parsed);

    const init = {} as Record<string, UnitForm[]>;
    parsed.forEach((id) => {
      init[id] = saved.step3_units?.[id] || [];
    });

    setUnitDetails(init);
  }, [router]);

  /* ================= LOAD BIDANG MASTER ================= */
  useEffect(() => {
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

        const map: Record<string, BidangUsaha> = {};
        list.forEach((b: BidangUsaha) => {
          map[b.sector_uuid] = b;
        });

        setBidangMap(map);
      });
  }, []);

  /* ================= LOGIC ================= */
  const addUnit = (bidang: string) => {
    setUnitDetails((prev) => ({
      ...prev,
      [bidang]: [...(prev[bidang] || []), { nama_unit: "", alamat_unit: "" }],
    }));
  };

  const removeUnit = (bidang: string, index: number) => {
    setUnitDetails((prev) => ({
      ...prev,
      [bidang]: prev[bidang].filter((_, i) => i !== index),
    }));
  };

  const updateUnit = (
    bidang: string,
    index: number,
    field: keyof UnitForm,
    value: string
  ) => {
    const copy = [...(unitDetails[bidang] || [])];
    copy[index][field] = value;
    setUnitDetails({ ...unitDetails, [bidang]: copy });
  };

  /* ================= VALIDATION ================= */
  const isValid =
    selectedBidang.length > 0 &&
    selectedBidang.every(
      (b) => (unitDetails[b]?.length || 0) > 0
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
        step3_units: unitDetails,
      })
    );

    router.push("/setup-awal/step4-pricing");
  };

  /* ================= UI ================= */
  return (
    <GlassCard className="w-full max-w-4xl mx-auto p-10 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">
      
      {/* BACK */}
      <div className="absolute top-6 left-6">
        <IconAction
          variant="back"
          onClick={() => router.push("/setup-awal/step2-bidang-usaha")}
        />
      </div>

      <PageHeader
        title="Struktur Unit Usaha"
        subtitle="Tambahkan unit usaha untuk setiap bidang yang dipilih"
        centered
        className="mb-8"
      />

      <div className="space-y-6 flex-1">
        {selectedBidang.map((bidangId) => {
          const bidang = bidangMap[bidangId];

          return (
            <div
              key={bidangId}
              className="
              border rounded-2xl p-6 space-y-4 transition
              bg-white dark:bg-slate-900
              border-gray-200 dark:border-slate-700
              "
            >
              <h3 className="text-lg font-bold">
                {bidang?.nama || "Bidang Usaha"}
              </h3>

              {(unitDetails[bidangId] || []).map((u, i) => (
                <div
                  key={i}
                  className="
                  p-4 rounded-xl space-y-2 transition border
                  bg-gray-50 dark:bg-slate-800
                  border-gray-200
                  dark:border-[rgba(255,255,255,0.08)]
                  "
                >
                <TextInput
                  label="Nama Unit Usaha"
                  value={u.nama_unit}
                  onChange={(val) =>
                    updateUnit(bidangId, i, "nama_unit", String(val))
                  }
                />
                <TextAreaInput
                  label="Alamat Unit Usaha"
                  rows={2}
                  value={u.alamat_unit}
                  onChange={(val) =>
                    updateUnit(bidangId, i, "alamat_unit", String(val))
                  }
                />
                  <button
                    onClick={() => removeUnit(bidangId, i)}
                    className="text-sm text-red-500"
                  >
                    Hapus Unit
                  </button>
                </div>
              ))}

              <button
                onClick={() => addUnit(bidangId)}
                className="text-sm font-semibold text-[var(--brand-primary)]"
              >
                + Tambah Unit
              </button>
            </div>
          );
        })}
      </div>

      <div className="pt-8">
        <ActionButton
          className="w-full"
          disabled={!isValid}
          onClick={handleNext}
        >
          Lanjut ke Pricing →
        </ActionButton>
      </div>

    </GlassCard>
  );
}
