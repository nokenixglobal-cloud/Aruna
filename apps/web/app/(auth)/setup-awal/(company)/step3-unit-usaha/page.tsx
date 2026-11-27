//=========================================================
// apps/web/app/(auth)/setup-awal/(company)/step3-unit-usaha/page.tsx
//=========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { getIcon } from "@/constants/icons";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";


/* =========================================================
   TYPES
========================================================= */

type UnitForm = {
  nama_unit: string;
  alamat_unit: string;
};

type BidangUsaha = {
  id: string;
  nama: string;
  icon?: string | null;
};


/* =========================================================
   PAGE
========================================================= */

export default function Step3UnitUsahaPage() {
  const router = useRouter();


  const [selectedBidang, setSelectedBidang] =
    useState<string[]>([]);

  const [bidangMap, setBidangMap] =
    useState<Record<string, BidangUsaha>>({});

  const [unitDetails, setUnitDetails] =
    useState<Record<string, UnitForm[]>>({});


  /* =======================================================
     LOAD PREVIOUS STEP
  ======================================================= */

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    const parsed: string[] =
      saved.step2_bidang_usaha || [];

    if (parsed.length === 0) {
      router.replace(
        "/setup-awal/step2-bidang-usaha"
      );
      return;
    }


    setSelectedBidang(parsed);


    const init: Record<string, UnitForm[]> = {};

    parsed.forEach((id) => {
      init[id] =
        saved.step3_units?.[id] || [];
    });


    setUnitDetails(init);

  }, [router]);


  /* =======================================================
     LOAD MASTER BIDANG
  ======================================================= */

  useEffect(() => {

    fetch(
      `${API_URL}/master/public/business-fields`,
      {
        credentials: "include",
      }
    )
      .then((r) => r.json())
      .then((res) => {

        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : [];


        const map:
          Record<string, BidangUsaha> = {};


        list.forEach(
          (b: BidangUsaha) => {
            map[b.id] = b;
          }
        );


        setBidangMap(map);

      })
      .catch(() => {
        setBidangMap({});
      });

  }, []);



  /* =======================================================
     UNIT ACTION
  ======================================================= */

  const addUnit = (bidang: string) => {

    setUnitDetails((prev) => ({
      ...prev,
      [bidang]: [
        ...(prev[bidang] || []),
        {
          nama_unit: "",
          alamat_unit: "",
        },
      ],
    }));

  };


  const removeUnit = (
    bidang: string,
    index: number
  ) => {

    setUnitDetails((prev) => ({
      ...prev,
      [bidang]:
        prev[bidang]?.filter(
          (_, i) => i !== index
        ) || [],
    }));

  };


  const updateUnit = (
    bidang: string,
    index: number,
    field: keyof UnitForm,
    value: string
  ) => {

    setUnitDetails((prev) => {

      const copy = [
        ...(prev[bidang] || []),
      ];

      copy[index] = {
        ...copy[index],
        [field]: value,
      };


      return {
        ...prev,
        [bidang]: copy,
      };

    });

  };


  /* =======================================================
     VALIDATION
  ======================================================= */

  const getDuplicateUnitIndexes = (bidang: string) => {
    const indexesByName = new Map<string, number[]>();

    (unitDetails[bidang] || []).forEach((unit, index) => {
      const normalizedName = unit.nama_unit.trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
      if (!normalizedName) return;
      indexesByName.set(normalizedName, [...(indexesByName.get(normalizedName) || []), index]);
    });

    return new Set(
      [...indexesByName.values()]
        .filter((indexes) => indexes.length > 1)
        .flat(),
    );
  };

  const hasDuplicateUnitNames = (bidang: string) =>
    getDuplicateUnitIndexes(bidang).size > 0;

  const isValid =
    selectedBidang.length > 0 &&
    selectedBidang.every(
      (bidang) =>
        (unitDetails[bidang]?.length || 0) > 0 &&
        !hasDuplicateUnitNames(bidang) &&
        unitDetails[bidang].every(
          (unit) =>
            unit.nama_unit.trim() &&
            unit.alamat_unit.trim()
        )
    );


  /* =======================================================
     NEXT
  ======================================================= */

  const handleNext = () => {

    const prev = JSON.parse(
      localStorage.getItem(
        "onboarding_setup"
      ) || "{}"
    );


    localStorage.setItem(
      "onboarding_setup",
      JSON.stringify({
        ...prev,
        step3_units: unitDetails,
      })
    );


    router.push(
      "/setup-awal/step4-addon"
    );

  };



  /* =======================================================
     UI
  ======================================================= */

  return (

    <OnboardingLayout step={3} totalSteps={7}>
      <>
      <OnboardingCard>


        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 03 · UNIT USAHA"
          title="Struktur Unit Usaha"
          subtitle="Tambahkan unit usaha untuk setiap bidang yang sudah Anda pilih."
          align="center"
        />



        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="flex-1 space-y-6">


          {selectedBidang.map(
            (bidangId) => {

            const bidang =
              bidangMap[bidangId];

            const BidangIcon =
              getIcon(bidang?.icon);


              return (

                <div
                  key={bidangId}
                  className="
                    rounded-3xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-5
                    space-y-5
                  "
                >


                  {/* BIDANG TITLE */}

                  <div>
                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.18em]
                        text-[var(--primary)]
                      "
                    >
                      BIDANG USAHA
                    </p>

                    <div
                      className="
                        mt-2
                        flex
                        items-center
                        gap-3
                      "
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          bg-[var(--brand-primary-soft)]
                          text-[var(--brand-primary)]
                        "
                      >
                        {BidangIcon ? (
                          <BidangIcon size={20} />
                        ) : (
                          <span className="text-sm">•</span>
                        )}
                      </div>

                      <h3
                        className="
                          text-lg
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {bidang?.nama || "Bidang Usaha"}
                      </h3>
                    </div>
                  </div>



                  {/* UNIT LIST */}

                  <div className="space-y-4">


                    {(unitDetails[bidangId] || [])
                      .map((unit, index) => (

                      <div
                        key={index}
                        className="
                          rounded-2xl
                          border
                          border-[var(--border-soft)]
                          bg-[var(--surface)]
                          p-4
                          space-y-4
                        "
                      >

                        <div
                          className="
                            flex
                            items-center
                            justify-between
                          "
                        >

                          <p
                            className="
                              text-xs
                              font-semibold
                              text-[var(--text-soft)]
                            "
                          >
                            Unit {index + 1}
                          </p>


                          <button
                            type="button"
                            onClick={() =>
                              removeUnit(
                                bidangId,
                                index
                              )
                            }
                            className="
                              flex
                              items-center
                              gap-1
                              text-xs
                              text-red-500
                              hover:opacity-80
                            "
                          >

                            <Trash2 size={13} />

                            Hapus

                          </button>

                        </div>


                        <TextInput
                          label="Nama Unit Usaha"
                          value={
                            unit.nama_unit
                          }
                          error={getDuplicateUnitIndexes(bidangId).has(index)
                            ? "Nama unit usaha tidak boleh sama dalam bidang usaha ini."
                            : undefined}
                          onChange={(val) =>
                            updateUnit(
                              bidangId,
                              index,
                              "nama_unit",
                              String(val)
                            )
                          }
                          placeholder="Contoh: Cabang Jakarta"
                        />


                        <TextAreaInput
                          label="Alamat Unit Usaha"
                          rows={2}
                          value={
                            unit.alamat_unit
                          }
                          onChange={(val) =>
                            updateUnit(
                              bidangId,
                              index,
                              "alamat_unit",
                              String(val)
                            )
                          }
                          placeholder="Alamat lengkap unit usaha"
                        />

                      </div>

                    ))}


                  </div>



                  {/* ADD UNIT */}

                  <button
                    type="button"
                    onClick={() =>
                      addUnit(bidangId)
                    }
                    className="
                      inline-flex
                      items-center
                      gap-2
                      text-sm
                      font-semibold
                      text-[var(--primary)]
                      hover:opacity-80
                    "
                  >

                    <Plus size={16} />

                    Tambah Unit Usaha

                  </button>


                </div>

              );

            }
          )}

        </div>



      </OnboardingCard>
      <StickyActionCard
        className="mt-4"
        showInfo={false}
        actionsClassName="w-full"
        actions={(
          <div className="grid w-full grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={() => router.push("/setup-awal/step2-bidang-usaha")}>Kembali</ActionButton>
            <ActionButton icon={ArrowRight} fullWidth disabled={!isValid} onClick={handleNext}>Lanjut ke Add-on</ActionButton>
          </div>
        )}
      />
      </>
    </OnboardingLayout>

  );
}
