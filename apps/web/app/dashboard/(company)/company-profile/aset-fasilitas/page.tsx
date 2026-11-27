"use client";

//===================================================================
// apps\web\app\dashboard\(company)\company-profile\aset-fasilitas\page.tsx
//===================================================================

import { useEffect, useMemo, useState } from "react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import {
  Boxes,
  Wallet,
  CheckCircle,
  Layers,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export default function CompanyAssetProfilePage() {
  const [assets, setAssets] = useState<any[]>([]);

  const [summary, setSummary] = useState({
    total: 0,
    nilai: 0,
    aktif: 0,
    nonaktif: 0,
  });

  const [openKategori, setOpenKategori] =
    useState<Record<string, boolean>>({});

  // ==========================================================
  // LOAD ASSETS
  // ==========================================================

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      const res = await axios.get(
        "/assets/company-assets",
      );

      const data =
        res.data?.data ||
        res.data ||
        [];

      setAssets(data);

      const total = data.length;

      const nilai = data.reduce(
        (sum: number, asset: any) =>
          sum +
          Number(
            asset.nilai_perolehan || 0,
          ),
        0,
      );

      const aktif = data.filter(
        (asset: any) =>
          asset.status?.name === "Aktif",
      ).length;

      const nonaktif =
        total - aktif;

      setSummary({
        total,
        nilai,
        aktif,
        nonaktif,
      });
    } catch (error) {
      console.error(
        "Gagal memuat aset:",
        error,
      );
    }
  };

  // ==========================================================
  // GROUP BY KATEGORI
  // ==========================================================

  const grouped = useMemo(() => {
    return assets.reduce(
      (
        acc: Record<string, any[]>,
        asset: any,
      ) => {
        const key =
          asset.kategori?.name ||
          "Lainnya";

        if (!acc[key]) {
          acc[key] = [];
        }

        acc[key].push(asset);

        return acc;
      },
      {},
    );
  }, [assets]);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <PageHeader
        title="Aset & Fasilitas"
        subtitle="Ringkasan aset dan fasilitas perusahaan"
        icon={<Boxes size={24} />}
        gradient
        className="mt-6"
      />

      {/* ======================================================
          SUMMARY
      ====================================================== */}

      <div
        className="
          grid
          grid-cols-2
          gap-4
          md:grid-cols-4
        "
      >
        <SummaryCard
          icon={Boxes}
          label="Total Aset"
          value={summary.total.toString()}
        />

        <SummaryCard
          icon={Wallet}
          label="Nilai Aset"
          value={`Rp ${summary.nilai.toLocaleString(
            "id-ID",
          )}`}
        />

        <SummaryCard
          icon={CheckCircle}
          label="Aset Aktif"
          value={summary.aktif.toString()}
        />

        <SummaryCard
          icon={Layers}
          label="Non Aktif"
          value={summary.nonaktif.toString()}
        />
      </div>

      {/* ======================================================
          CATEGORY LIST
      ====================================================== */}

      <div className="space-y-4">
        {Object.entries(grouped).map(
          ([kategori, list]: [
            string,
            any[],
          ]) => {
            const isOpen =
              openKategori[kategori];

            return (
              <GlassCard
                key={kategori}
                className="
                  overflow-hidden
                  p-0
                "
              >
                {/* ==================================================
                    CATEGORY HEADER
                ================================================== */}

                <button
                  type="button"
                  onClick={() =>
                    setOpenKategori(
                      (prev) => ({
                        ...prev,
                        [kategori]:
                          !prev[kategori],
                      }),
                    )
                  }
                  aria-expanded={isOpen}
                  className="
                    group
                    flex
                    w-full
                    items-center
                    justify-between
                    gap-4
                    px-5
                    py-4
                    text-left
                    transition-colors
                    duration-200
                    hover:bg-[var(--surface-soft)]
                    focus:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-[var(--primary)]
                  "
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--brand-primary-soft)]
                        text-[var(--primary)]
                        transition-transform
                        duration-200
                        group-hover:scale-105
                      "
                    >
                      {isOpen ? (
                        <ChevronDown
                          size={17}
                        />
                      ) : (
                        <ChevronRight
                          size={17}
                        />
                      )}
                    </span>

                    <div className="min-w-0">
                      <h3
                        className="
                          truncate
                          text-sm
                          font-bold
                          text-[var(--fg)]
                        "
                      >
                        {kategori}
                      </h3>

                      <p
                        className="
                          mt-0.5
                          text-[10px]
                          text-[var(--text-soft)]
                        "
                      >
                        Daftar aset berdasarkan
                        kategori
                      </p>
                    </div>
                  </div>

                  <span
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                      px-3
                      py-1
                      text-[10px]
                      font-semibold
                      text-[var(--text-soft)]
                    "
                  >
                    {list.length} aset
                  </span>
                </button>

                {/* ==================================================
                    CONTENT
                ================================================== */}

                {isOpen && (
                  <div
                    className="
                      border-t
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]
                    "
                  >
                    {list.map(
                      (
                        asset: any,
                        index: number,
                      ) => {
                        const status =
                          asset.status?.name ||
                          "-";

                        const isActive =
                          status ===
                          "Aktif";

                        return (
                          <div
                            key={asset.id}
                            className="
                              relative
                              border-b
                              border-[var(--border-soft)]
                              px-5
                              py-4
                              last:border-b-0
                            "
                          >
                            {/* Theme accent */}
                            <div
                              className="
                                absolute
                                bottom-3
                                left-0
                                top-3
                                w-0.5
                                rounded-r-full
                                opacity-60
                              "
                              style={{
                                background:
                                  isActive
                                    ? "var(--success)"
                                    : "var(--border-soft)",
                              }}
                            />

                            <div
                              className="
                                grid
                                gap-4
                                md:grid-cols-3
                                md:items-center
                              "
                            >
                              {/* ASSET */}

                              <div className="min-w-0">
                                <p
                                  className="
                                    truncate
                                    text-sm
                                    font-semibold
                                    text-[var(--fg)]
                                  "
                                >
                                  {index + 1}.{" "}
                                  {asset.nama_aset}
                                </p>

                                <div
                                  className="
                                    mt-1.5
                                    flex
                                    items-center
                                    gap-1.5
                                    text-xs
                                  "
                                >
                                  <span
                                    className="
                                      text-[var(--text-soft)]
                                    "
                                  >
                                    Lokasi:
                                  </span>

                                  <span
                                    className="
                                      truncate
                                      font-medium
                                      text-[var(--text-muted)]
                                    "
                                  >
                                    {asset.location
                                      ?.name ||
                                      "-"}
                                  </span>
                                </div>
                              </div>

                              {/* STATUS */}

                              <div>
                                <p
                                  className="
                                    mb-1
                                    text-[9px]
                                    font-semibold
                                    uppercase
                                    tracking-[0.14em]
                                    text-[var(--text-soft)]
                                  "
                                >
                                  Status
                                </p>

                                <span
                                  className="
                                    inline-flex
                                    items-center
                                    gap-1.5
                                    rounded-full
                                    border
                                    px-2.5
                                    py-1
                                    text-[10px]
                                    font-semibold
                                  "
                                  style={{
                                    color:
                                      isActive
                                        ? "var(--success)"
                                        : "var(--text-soft)",
                                    borderColor:
                                      isActive
                                        ? "color-mix(in srgb, var(--success) 25%, transparent)"
                                        : "var(--border-soft)",
                                    background:
                                      isActive
                                        ? "color-mix(in srgb, var(--success) 10%, transparent)"
                                        : "var(--surface-soft)",
                                  }}
                                >
                                  <span
                                    className="
                                      h-1.5
                                      w-1.5
                                      rounded-full
                                    "
                                    style={{
                                      background:
                                        isActive
                                          ? "var(--success)"
                                          : "var(--text-soft)",
                                    }}
                                  />

                                  {status}
                                </span>
                              </div>

                              {/* NILAI */}

                              <div
                                className="
                                  text-left
                                  md:text-right
                                "
                              >
                                <p
                                  className="
                                    mb-1
                                    text-[9px]
                                    font-semibold
                                    uppercase
                                    tracking-[0.14em]
                                    text-[var(--text-soft)]
                                  "
                                >
                                  Nilai Perolehan
                                </p>

                                <p
                                  className="
                                    text-sm
                                    font-bold
                                    text-[var(--fg)]
                                  "
                                >
                                  Rp{" "}
                                  {Number(
                                    asset.nilai_perolehan ||
                                      0,
                                  ).toLocaleString(
                                    "id-ID",
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </GlassCard>
            );
          },
        )}
      </div>

      {/* ======================================================
          EMPTY STATE
      ====================================================== */}

      {assets.length === 0 && (
        <GlassCard className="p-8">
          <div className="flex flex-col items-center justify-center text-center">
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <Boxes size={22} />
            </div>

            <p
              className="
                mt-4
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Belum ada aset
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Data aset dan fasilitas perusahaan
              belum tersedia.
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}