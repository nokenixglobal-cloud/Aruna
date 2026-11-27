//======================================================================
// apps\web\shared\unit-features\pengaturan\sections\PosPricingSettingsSection.tsx
//======================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Percent, ReceiptText, Settings2 } from "lucide-react";
import { useRouter, useParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import TextInput from "@/components/ui/forms/TextInput";

/* ================= TYPES ================= */

interface Props {
  showHeader?: boolean;
}

type PricingItem = {
  key: "tax" | "service" | "discount";
  title: string;
  description: string;
  enabled: boolean;
  rate: string;
  rateLabel: string;
  setEnabled: (value: boolean) => void;
  setRate: (value: string) => void;
};

/* ================= COMPONENT ================= */

export default function PosPricingSettingsSection({
  showHeader = true,
}: Props) {
  const router = useRouter();
  const params = useParams();

  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  /* ================= STATE ================= */

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [useTax, setUseTax] = useState(true);
  const [taxRate, setTaxRate] = useState("0");

  const [useService, setUseService] = useState(false);
  const [serviceRate, setServiceRate] = useState("0");

  const [useDiscount, setUseDiscount] = useState(true);
  const [defaultDiscount, setDefaultDiscount] = useState("0");

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    if (!unitId) {
      setInitialLoading(false);
      return;
    }

    let mounted = true;

    const fetchData = async () => {
      try {
        setInitialLoading(true);

        const res = await fetch(
          `/api/seller/${unitId}/settings/pos-pricing`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error("Gagal mengambil pengaturan POS.");
        }

        const data = await res.json();

        if (!mounted) return;

        setUseTax(Boolean(data.is_tax_enabled));
        setTaxRate(String(data.tax_rate ?? 0));

        setUseService(Boolean(data.is_service_enabled));
        setServiceRate(String(data.service_rate ?? 0));

        setUseDiscount(Boolean(data.is_discount_enabled));
        setDefaultDiscount(String(data.default_discount ?? 0));
      } catch (err) {
        console.error("Load POS settings error:", err);
      } finally {
        if (mounted) {
          setInitialLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [unitId]);

  /* ================= DERIVED DATA ================= */

  const activeCount = useMemo(
    () =>
      [useTax, useService, useDiscount].filter(Boolean).length,
    [useTax, useService, useDiscount]
  );

  const pricingItems: PricingItem[] = [
    {
      key: "tax",
      title: "Pajak",
      description:
        "Tambahkan pajak secara otomatis pada transaksi POS.",
      enabled: useTax,
      rate: taxRate,
      rateLabel: "Tarif Pajak (%)",
      setEnabled: setUseTax,
      setRate: setTaxRate,
    },
    {
      key: "service",
      title: "Service Charge",
      description:
        "Tambahkan biaya layanan secara otomatis pada transaksi.",
      enabled: useService,
      rate: serviceRate,
      rateLabel: "Tarif Service (%)",
      setEnabled: setUseService,
      setRate: setServiceRate,
    },
    {
      key: "discount",
      title: "Diskon",
      description:
        "Gunakan nilai diskon default saat membuat transaksi baru.",
      enabled: useDiscount,
      rate: defaultDiscount,
      rateLabel: "Default Diskon (%)",
      setEnabled: setUseDiscount,
      setRate: setDefaultDiscount,
    },
  ];

  /* ================= VALIDATION ================= */

  const normalizeRate = (value: string) => {
    if (value === "") return "";

    const numeric = Number(value);

    if (Number.isNaN(numeric)) return "0";

    return String(Math.min(100, Math.max(0, numeric)));
  };

  const handleRateChange = (
    value: string,
    setter: (value: string) => void
  ) => {
    setter(normalizeRate(value));
  };

  /* ================= SAVE ================= */

  const handleSave = async () => {
    if (!unitId || loading) return;

    const tax = Number(taxRate || 0);
    const service = Number(serviceRate || 0);
    const discount = Number(defaultDiscount || 0);

    if (
      tax < 0 ||
      tax > 100 ||
      service < 0 ||
      service > 100 ||
      discount < 0 ||
      discount > 100
    ) {
      alert("Nilai persentase harus berada di antara 0–100%.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `/api/seller/${unitId}/settings/pos-pricing`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            is_tax_enabled: useTax,
            tax_rate: tax,

            is_service_enabled: useService,
            service_rate: service,

            is_discount_enabled: useDiscount,
            default_discount: discount,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menyimpan pengaturan.");
      }

      alert("Pengaturan harga & transaksi berhasil disimpan.");
    } catch (err) {
      console.error("Save POS settings error:", err);
      alert("Gagal menyimpan pengaturan.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOADING ================= */

  if (initialLoading) {
    return (
      <div className="space-y-6 pb-24">
        {showHeader && (
          <PageHeader
            title="Pengaturan Harga & Transaksi"
            subtitle="Atur pajak, service, dan diskon pada sistem POS"
            icon={<Settings2 size={24} />}
            gradient
            className="mt-3"
          />
        )}

        <div className="space-y-5">
          {[1, 2, 3].map((item) => (
            <GlassCard
              key={item}
              className="rounded-3xl p-7 md:p-8"
            >
              <div className="animate-pulse space-y-6">
                <div className="h-5 w-36 rounded-lg bg-[var(--surface-soft)]" />
                <div className="h-4 w-72 rounded-lg bg-[var(--surface-soft)]" />

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="h-14 rounded-2xl bg-[var(--surface-soft)]" />
                  <div className="h-14 rounded-2xl bg-[var(--surface-soft)]" />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="space-y-6 pb-28">
      {/* ============================================================
          HEADER
      ============================================================ */}

      {showHeader && (
        <PageHeader
          title="Pengaturan Harga & Transaksi"
          subtitle="Atur pajak, service, dan diskon pada sistem POS"
          icon={<Settings2 size={24} />}
          gradient
          className="mt-3"
          actions={
            <ActionButton
              variant="outline"
              icon={<ArrowLeft size={18} />}
              onClick={() => router.back()}
              disabled={loading}
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      {/* ============================================================
          SUMMARY
      ============================================================ */}

      <GlassCard
        className="
          relative
          overflow-hidden
          rounded-3xl
          p-6
          md:p-7
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-50
            blur-3xl
          "
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--brand-primary-soft)]
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <ReceiptText size={21} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-[var(--fg)]">
                Komponen Transaksi
              </h2>

              <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
                Tentukan komponen tambahan yang akan diterapkan
                pada transaksi POS.
              </p>
            </div>
          </div>

          <div
            className="
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-full
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-1.5
              text-xs
              font-medium
              text-[var(--text-soft)]
            "
          >
            <CheckCircle2
              size={14}
              className="text-[var(--brand-primary)]"
            />

            {activeCount} dari 3 aktif
          </div>
        </div>
      </GlassCard>

      {/* ============================================================
          PRICING SETTINGS
      ============================================================ */}

      <div className="space-y-5">
        {pricingItems.map((item) => (
          <GlassCard
            key={item.key}
            className="
              overflow-hidden
              rounded-3xl
              p-6
              md:p-7
            "
          >
            <div className="space-y-6">
              {/* SECTION HEADER */}

              <div className="flex items-start justify-between gap-4">
                <SectionTitle
                  title={item.title}
                  description={item.description}
                />

                <span
                  className={`
                    shrink-0
                    rounded-full
                    border
                    px-3
                    py-1
                    text-[11px]
                    font-semibold
                    ${
                      item.enabled
                        ? "border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                        : "border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]"
                    }
                  `}
                >
                  {item.enabled ? "Aktif" : "Nonaktif"}
                </span>
              </div>

              {/* FORM */}

              <div className="grid gap-5 md:grid-cols-2">
                <div
                  className="
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    p-4
                  "
                >
                  <CheckboxFilterItem
                    label={
                      item.key === "tax"
                        ? "Aktifkan Pajak"
                        : item.key === "service"
                        ? "Aktifkan Service"
                        : "Aktifkan Diskon"
                    }
                    checked={item.enabled}
                    onChange={item.setEnabled}
                  />

                  <p className="mt-2 pl-1 text-xs leading-5 text-[var(--text-soft)]">
                    {item.enabled
                      ? "Komponen ini akan diterapkan pada transaksi sesuai tarif yang ditentukan."
                      : "Komponen ini tidak akan diterapkan pada transaksi."}
                  </p>
                </div>

                <div>
                  <TextInput
                    label={item.rateLabel}
                    value={item.rate}
                    onChange={(value) =>
                      handleRateChange(value as string, item.setRate)
                    }
                    disabled={!item.enabled}
                    icon={<Percent size={16} />}
                  />

                  <p className="mt-2 text-[11px] text-[var(--text-soft)]">
                    Masukkan nilai antara 0–100%.
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* ============================================================
          SAVE BAR
      ============================================================ */}

      <div
        className="
          sticky
          bottom-4
          z-20
          flex
          justify-center
          px-2
        "
      >
        <div
          className="
            flex
            w-full
            max-w-2xl
            items-center
            justify-between
            gap-4
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
            shadow-[0_16px_45px_rgba(15,23,42,0.12)]
            backdrop-blur-xl
          "
        >
          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-medium text-[var(--fg)]">
              Pengaturan transaksi
            </p>

            <p className="text-xs text-[var(--text-soft)]">
              Simpan perubahan konfigurasi POS.
            </p>
          </div>

          <ActionButton
            className="min-w-[190px] sm:min-w-[220px]"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Menyimpan..." : "Simpan Pengaturan"}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}