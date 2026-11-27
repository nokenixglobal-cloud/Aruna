//===========================================================
// apps/web/app/(auth)/setup-awal/(company)/step2-bidang-usaha/page.tsx
//===========================================================

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

import { getIcon } from "@/constants/icons";

/* =====================================================
   API
===================================================== */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

/* =====================================================
   TYPES
===================================================== */

type BillingPeriod = "monthly" | "yearly";

type MenuFeature = {
  id: string;
  label: string;
  key?: string;
  icon?: string | null;
  route?: string | null;
  module?: string | null;
  order_number?: number;
  is_active?: boolean;
  is_visible?: boolean;
  level?: number;
  group_name?: string | null;
};

type BidangPricing = {
  billing_cycle?: string;
  price?: number | null;
  discount_rp?: number | null;
  discount_pct?: number | null;
  final_price?: number | null;
  is_active?: boolean;
};

type BidangUsaha = {
  id: string;
  kode?: string;
  nama: string;
  description?: string | null;

  icon?: string | null;

  pricing?: BidangPricing[];

  menus?: MenuFeature[];
};

/* =====================================================
   HELPERS
===================================================== */

const getHarga = (
  bidang: BidangUsaha,
  period: BillingPeriod,
): number | null => {

  const pricing =
    bidang.pricing?.find(
      (item) =>
        item.billing_cycle?.toUpperCase() ===
        (
          period === "yearly"
            ? "YEARLY"
            : "MONTHLY"
        ) && item.is_active !== false,
    );

  if (!pricing) {
    return null;
  }

  return (
    pricing.final_price ??
    pricing.price ??
    null
  );
};

/* =====================================================
   PAGE
===================================================== */

export default function Step2BidangUsahaPage() {
  const router =
    useRouter();

  /* =====================================================
     STATE
  ===================================================== */

  const [
    bidangList,
    setBidangList,
  ] = useState<
    BidangUsaha[]
  >([]);

  const [
    selectedBidang,
    setSelectedBidang,
  ] = useState<
    string[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    loadError,
    setLoadError,
  ] = useState(false);

  const carouselRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  /* =====================================================
     LOAD MASTER + PRICING
  ===================================================== */

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setLoadError(false);

        const [
          pricingRes,
          bidangRes,
        ] = await Promise.all([
          fetch(
            `${API_URL}/master/pricing-bidang-usaha`,
            {
              credentials:
                "include",
            },
          ),

          fetch(
            `${API_URL}/master/public/business-fields`,
            {
              credentials:
                "include",
            },
          ),
        ]);

        if (
          !pricingRes.ok ||
          !bidangRes.ok
        ) {
          throw new Error(
            "Gagal mengambil data",
          );
        }

        const pricing =
          await pricingRes.json();

        const bidang =
          await bidangRes.json();

        /* ================================================
           PRICING MAP
        ================================================= */

        const pricingMap:
          Record<string, BidangPricing[]> = {};

        if (Array.isArray(pricing)) {
          pricing.forEach((item) => {

            if (!item?.bidang_usaha_id) {
              return;
            }

            if (
              !pricingMap[
                item.bidang_usaha_id
              ]
            ) {
              pricingMap[
                item.bidang_usaha_id
              ] = [];
            }

            pricingMap[
              item.bidang_usaha_id
            ].push(item);
          });
        }

        /* ================================================
           BUSINESS FIELDS
        ================================================= */

        const list =
          Array.isArray(bidang)
            ? bidang
            : [];

        const merged =
          list
            .map(
              (
                item: BidangUsaha,
              ) => ({
                ...item,

                pricing:
                  pricingMap[
                    item.id
                  ] ?? [],

                menus:
                  Array.isArray(
                    item.menus,
                  )
                    ? item.menus
                    : [],
              }),
            )
            .sort(
              (a, b) =>
                a.nama.localeCompare(
                  b.nama,
                  "id",
                  {
                    sensitivity:
                      "base",
                  },
                ),
            );

        setBidangList(
          merged,
        );
      } catch {
        setBidangList([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  /* =====================================================
     LOAD SAVED
  ===================================================== */

  useEffect(() => {
    try {
      const saved =
        JSON.parse(
          localStorage.getItem(
            "onboarding_setup",
          ) || "{}",
        );

      if (
        Array.isArray(
          saved.step2_bidang_usaha,
        )
      ) {
        setSelectedBidang(
          saved.step2_bidang_usaha,
        );
      }

    } catch {
      setSelectedBidang([]);
    }
  }, []);

  
  /* =====================================================
     SORTED FIELDS
  ===================================================== */

  const sortedBidang =
    useMemo(() => {
      return [...bidangList]
        .filter((bidang) => {
          return getHarga(bidang, "monthly") !== null || getHarga(bidang, "yearly") !== null;
        })
        .sort((a, b) =>
          a.nama.localeCompare(
            b.nama,
            "id",
            {
              sensitivity: "base",
            },
          ),
        );
    }, [
      bidangList,
    ]);


  useEffect(() => {
    setSelectedBidang((prev) =>
      prev.filter((id) => {
        const bidang =
          bidangList.find(
            (item) =>
              item.id === id,
          );

        if (!bidang) {
          return false;
        }

        return getHarga(bidang, "monthly") !== null || getHarga(bidang, "yearly") !== null;
      }),
    );
  }, [
    bidangList,
  ]);

  /* =====================================================
     SELECT / REMOVE
  ===================================================== */

  const toggleBidang = (
    id: string,
  ) => {
    setSelectedBidang(
      (prev) =>
        prev.includes(id)
          ? prev.filter(
              (item) =>
                item !== id,
            )
          : [
              ...prev,
              id,
            ],
    );
  };

  /* =====================================================
     CAROUSEL
  ===================================================== */

  const scrollCarousel = (
    direction:
      | "left"
      | "right",
  ) => {
    const element =
      carouselRef.current;

    if (!element) {
      return;
    }

    const amount =
      Math.max(
        element.clientWidth *
          0.82,
        320,
      );

    element.scrollBy({
      left:
        direction ===
        "left"
          ? -amount
          : amount,

      behavior:
        "smooth",
    });
  };

  /* =====================================================
     NEXT
  ===================================================== */

  const handleNext = () => {
    if (
      selectedBidang.length ===
      0
    ) {
      return;
    }

    try {
      const prev =
        JSON.parse(
          localStorage.getItem(
            "onboarding_setup",
          ) || "{}",
        );

      localStorage.setItem(
        "onboarding_setup",
        JSON.stringify({
          ...prev,

          step2_bidang_usaha:
            selectedBidang,

        }),
      );
    } catch {
      return;
    }

    router.push(
      "/setup-awal/step3-unit-usaha",
    );
  };

  /* =====================================================
     FEATURE SORT
  ===================================================== */

  const getFeatures = (
    bidang: BidangUsaha,
  ) => {
    return [
      ...(bidang.menus ?? []),
    ]
      .filter(
        (menu) =>
          menu.is_active !==
            false &&
          menu.is_visible !==
            false,
      )
      .sort(
        (a, b) =>
          (a.order_number ?? 0) -
          (b.order_number ?? 0),
      );
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <OnboardingLayout step={2} totalSteps={7}>
      <>
      <OnboardingCard>

        {/* ==========================================
            HEADER
        ========================================== */}

        <OnboardingHeader
          eyebrow="LANGKAH 02 · BIDANG USAHA"
          title="Pilih Bidang Usaha"
          subtitle="Pilih satu atau beberapa bidang usaha yang ingin Anda kelola. Setiap bidang memiliki fitur dan harga tersendiri."
          subtitleClassName="!max-w-none text-xs whitespace-normal sm:text-sm lg:whitespace-nowrap"
          align="center"
        />

        {/* ==========================================
            SUMMARY
        ========================================== */}

        <div
          className="
            mt-6
            flex
            items-center
            justify-between
            gap-4
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >
          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Sparkles
                size={17}
              />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Bidang usaha dipilih
              </p>

              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Periode tagihan dipilih pada langkah Ringkasan & Biaya
              </p>
            </div>
          </div>

          <span
            className="
              shrink-0
              rounded-full
              bg-[var(--brand-primary-soft)]
              px-3
              py-1
              text-xs
              font-bold
              text-[var(--primary)]
            "
          >
            {selectedBidang.length}
          </span>
        </div>

        {/* ==========================================
            CAROUSEL HEADER
        ========================================== */}

        <div
          className="
            mt-7
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <div>
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Pilih bidang usaha
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Centang bidang yang sesuai
              dengan bisnis Anda.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => scrollCarousel("left")} disabled={loading || sortedBidang.length === 0} aria-label="Bidang usaha sebelumnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={17}/></button>
            <button type="button" onClick={() => scrollCarousel("right")} disabled={loading || sortedBidang.length === 0} aria-label="Bidang usaha berikutnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40"><ArrowRight size={17}/></button>
          </div>
        </div>

        {/* ==========================================
            CAROUSEL
        ========================================== */}

        <div
          ref={carouselRef}
          className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-scroll scroll-smooth pb-3 [scrollbar-color:var(--border-soft)_var(--surface-soft)] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--border-soft)] [&::-webkit-scrollbar-thumb:hover]:bg-[var(--primary)] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[var(--surface-soft)]"
        >

          {/* ========================================
              LOADING
          ======================================== */}

          {loading &&
            Array.from({
              length: 2,
            }).map(
              (_, index) => (
                <div
                  key={index}
                  className="
                    min-w-[290px]
                    max-w-[290px]
                    shrink-0
                    snap-start
                    animate-pulse
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-5
                  "
                >
                  <div
                    className="
                      h-10
                      w-10
                      rounded-xl
                      bg-[var(--border-soft)]
                    "
                  />

                  <div
                    className="
                      mt-4
                      h-4
                      w-2/3
                      rounded
                      bg-[var(--border-soft)]
                    "
                  />

                  <div
                    className="
                      mt-3
                      h-3
                      w-full
                      rounded
                      bg-[var(--border-soft)]
                    "
                  />

                  <div
                    className="
                      mt-2
                      h-3
                      w-4/5
                      rounded
                      bg-[var(--border-soft)]
                    "
                  />

                  <div
                    className="
                      mt-6
                      h-20
                      rounded-xl
                      bg-[var(--border-soft)]
                    "
                  />
                </div>
              ),
            )}

          {/* ========================================
              ERROR
          ======================================== */}

          {!loading &&
            loadError && (
              <div
                className="
                  flex
                  min-h-[180px]
                  w-full
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-red-500/20
                  bg-red-500/5
                  px-6
                  text-center
                "
              >
                <div>
                  <p
                    className="
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Data bidang usaha
                    belum dapat dimuat
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      text-[var(--text-soft)]
                    "
                  >
                    Silakan coba lagi.
                  </p>
                </div>
              </div>
            )}

          {/* ========================================
              EMPTY
          ======================================== */}

          {!loading &&
            !loadError &&
            sortedBidang.length ===
              0 && (
              <div
                className="
                  flex
                  min-h-[180px]
                  w-full
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-6
                  text-center
                "
              >
                <p
                  className="
                    text-sm
                    text-[var(--text-soft)]
                  "
                >
                  Belum ada bidang usaha
                  yang tersedia.
                </p>
              </div>
            )}

          {/* ========================================
              CARDS
          ======================================== */}

          {!loading &&
            !loadError &&
            sortedBidang.map(
              (bidang) => {
                const BidangIcon =
                  getIcon(bidang.icon);

                const checked =
                  selectedBidang.includes(
                    bidang.id,
                  );

                const hargaBulanan = getHarga(bidang, "monthly");
                const hargaTahunan = getHarga(bidang, "yearly");

                const features =
                  getFeatures(
                    bidang,
                  );

                return (
                  <div
                    key={bidang.id}
                    className={`
                      group
                      relative
                      min-w-[290px]
                      max-w-[290px]
                      shrink-0
                      snap-start
                      overflow-hidden
                      rounded-2xl
                      border
                      p-4
                      transition-all
                      duration-200
                      ${
                        checked
                          ? `
                            border-[var(--brand-primary)]
                            bg-[var(--brand-primary-soft)]
                            shadow-lg
                            shadow-[var(--brand-primary)]/10
                          `
                          : `
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                            opacity-70
                            grayscale-[35%]
                            hover:border-[var(--brand-primary-hover)]
                            hover:opacity-90
                            hover:grayscale-0
                          `
                      }
                    `}
                  >

                    {/* ==================================
                        CHECKBOX
                    ================================== */}

                    <CheckboxFilterItem
                      label={bidang.nama}
                      icon={
                        BidangIcon ? (
                          <BidangIcon size={18} />
                        ) : undefined
                      }
                      checked={checked}
                      onChange={() =>
                        toggleBidang(bidang.id)
                      }
                      variant="default"
                      fullWidth
                    />

                    {/* ==================================
                        DESCRIPTION
                    ================================== */}

                    {bidang.description && (
                      <p
                        className="
                          mt-3
                          line-clamp-3
                          text-xs
                          leading-5
                          text-[var(--text-soft)]
                        "
                      >
                        {
                          bidang.description
                        }
                      </p>
                    )}

                    {/* ==================================
                        FEATURES
                    ================================== */}

                    {features.length >
                      0 && (
                      <div
                        className="
                          mt-4
                          border-t
                          border-[var(--border-soft)]
                          pt-4
                        "
                      >
                        <p
                          className="
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-wider
                            text-[var(--text-soft)]
                          "
                        >
                          Fitur tersedia
                        </p>

                        <div
                          className="
                            mt-2
                            space-y-1.5
                          "
                        >
                          {features
                            .slice(
                              0,
                              5,
                            )
                            .map(
                              (
                                menu,
                              ) => {
                                const Icon =
                                  getIcon(
                                    menu.icon,
                                  );

                                return (
                                  <div
                                    key={
                                      menu.id
                                    }
                                    className="
                                      flex
                                      items-center
                                      gap-2
                                      text-xs
                                      text-[var(--fg)]
                                    "
                                  >
                                    <span
                                      className="
                                        flex
                                        h-6
                                        w-6
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-lg
                                        bg-[var(--surface)]
                                        text-[var(--brand-primary)]
                                      "
                                    >
                                      {Icon ? (
                                        <Icon
                                          size={
                                            14
                                          }
                                        />
                                      ) : (
                                        <Check
                                          size={
                                            13
                                          }
                                        />
                                      )}
                                    </span>

                                    <span className="truncate">
                                      {
                                        menu.label
                                      }
                                    </span>
                                  </div>
                                );
                              },
                            )}

                          {features.length >
                            5 && (
                            <p
                              className="
                                pt-1
                                text-[11px]
                                font-medium
                                text-[var(--brand-primary)]
                              "
                            >
                              +
                              {features.length -
                                5}{" "}
                              fitur lainnya
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ==================================
                        PRICE
                    ================================== */}

                    <div
                      className="
                        mt-4
                        border-t
                        border-[var(--border-soft)]
                        pt-4
                      "
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Tarif per unit usaha</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {[
                          { label: "Bulanan", amount: hargaBulanan },
                          { label: "Tahunan", amount: hargaTahunan },
                        ].map((item) => (
                          <div key={item.label} className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface)]/70 px-2.5 py-2">
                            <span className="block text-[9px] text-[var(--text-soft)]">{item.label}</span>
                            <span className="mt-0.5 block truncate text-xs font-bold tabular-nums text-[var(--primary)]">
                              {item.amount === null ? "—" : `Rp ${item.amount.toLocaleString("id-ID")}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              },
            )}

        </div>

        {/* ==========================================
            SELECTED COUNT
        ========================================== */}

        <div
          className="
            mt-2
            text-center
            text-xs
            text-[var(--text-soft)]
          "
        >
          {selectedBidang.length >
          0
            ? `${selectedBidang.length} bidang usaha dipilih`
            : "Pilih minimal satu bidang usaha"}
        </div>

      </OnboardingCard>
      <StickyActionCard
        className="mt-4"
        showInfo={false}
        actionsClassName="w-full"
        actions={(
          <div className="grid w-full grid-cols-2 gap-2">
            <ActionButton variant="outline" icon={ArrowLeft} fullWidth onClick={() => router.push("/setup-awal/step1-company")}>Kembali</ActionButton>
            <ActionButton icon={ArrowRight} fullWidth disabled={selectedBidang.length === 0} onClick={handleNext}>Lanjut</ActionButton>
          </div>
        )}
      />
      </>
    </OnboardingLayout>
  );
}
