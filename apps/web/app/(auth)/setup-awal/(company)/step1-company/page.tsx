//===============================================================
//apps\web\app\(auth)\setup-awal\(company)\step1-company\page.tsx
//===============================================================
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";
import { ArrowRight, Building2, CalendarDays, CircleDollarSign, MapPin } from "lucide-react";

import IconAction from "@/components/ui/buttons/IconAction";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import MapPicker from "@/components/ui/common/MapPicker";

import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type CompanyTypePrice = {
  company_type_id: string;
  billing_cycle: "MONTHLY" | "YEARLY" | string;
  price?: number | string | null;
  final_price?: number | string | null;
  is_active?: boolean;
};

function formatRupiah(value: number) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

/* =========================================================
   FORMAT NPWP
========================================================= */

const formatNpwp = (value: string) => {
  const v = value.replace(/\D/g, "").slice(0, 15);

  const p1 = v.slice(0, 2);
  const p2 = v.slice(2, 5);
  const p3 = v.slice(5, 8);
  const p4 = v.slice(8, 9);
  const p5 = v.slice(9, 12);
  const p6 = v.slice(12, 15);

  let result = p1;

  if (p2) result += "." + p2;
  if (p3) result += "." + p3;
  if (p4) result += "." + p4;
  if (p5) result += "-" + p5;
  if (p6) result += "." + p6;

  return result;
};

/* =========================================================
   PAGE
========================================================= */

export default function Step1CompanyPage() {
  const router = useRouter();

  /* =======================================================
     LOGIN CHECK
  ======================================================= */

  useEffect(() => {
    let cancelled = false;
    const verifyAccess = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/check`, { credentials: "include" });
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        const identityRedirect = await getIdentityRedirect("/setup-awal/step1-company");
        if (!cancelled && identityRedirect) router.replace(identityRedirect);
      } catch {
        if (!cancelled) router.replace("/login");
      }
    };
    void verifyAccess();
    return () => { cancelled = true; };
  }, [router]);

  /* =======================================================
     STATE
  ======================================================= */

  const [companyTypes, setCompanyTypes] = useState<any[]>([]);
  const [companyTypePrices, setCompanyTypePrices] = useState<CompanyTypePrice[]>([]);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [pricesError, setPricesError] = useState("");

  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [address, setAddress] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [provinceName, setProvinceName] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [regencyName, setRegencyName] = useState("");
  const [latitude, setLatitude] = useState(-6.2);
  const [longitude, setLongitude] = useState(106.8);
  const [locationSet, setLocationSet] = useState(false);
  const [npwp, setNpwp] = useState("");
  const [nib, setNib] = useState("");

  /* =======================================================
     LOAD MASTER COMPANY TYPE
  ======================================================= */

  useEffect(() => {
    let cancelled = false;
    const loadCompanyTypes = async () => {
      try {
        const [typesResponse, pricesResponse] = await Promise.all([
          fetch(`${API_URL}/master/public/company-types`, { credentials: "include", cache: "no-store" }),
          fetch(`${API_URL}/master/pricing-company-types`, { credentials: "include", cache: "no-store" }),
        ]);

        if (!typesResponse.ok) throw new Error("Daftar Company Type belum dapat dimuat.");
        const typesResult = await typesResponse.json();
        const types = Array.isArray(typesResult) ? typesResult : typesResult?.data;

        if (!cancelled) {
          setCompanyTypes(Array.isArray(types) ? types : []);
        }

        if (!pricesResponse.ok) {
          throw new Error("Tarif Company Type belum dapat dimuat.");
        }

        const pricesResult = await pricesResponse.json();
        const prices = Array.isArray(pricesResult) ? pricesResult : pricesResult?.data;
        if (!cancelled) setCompanyTypePrices(Array.isArray(prices) ? prices : []);
      } catch {
        if (!cancelled) setPricesError("Tarif Company Type belum dapat dimuat. Harga akan ditampilkan setelah konfigurasi tersedia.");
      } finally {
        if (!cancelled) setPricesLoading(false);
      }
    };

    void loadCompanyTypes();
    return () => { cancelled = true; };
  }, []);

  const selectedCompanyType = companyTypes.find((item) => item.kode === companyType);
  const selectedTypePrices = selectedCompanyType
    ? companyTypePrices.filter((item) => item.company_type_id === selectedCompanyType.id && item.is_active !== false)
    : [];
  const getCyclePrice = (cycle: "MONTHLY" | "YEARLY") => {
    const price = selectedTypePrices.find((item) => item.billing_cycle?.toUpperCase() === cycle);
    if (!price) return null;
    return Number(price.final_price ?? price.price ?? 0);
  };

  /* =======================================================
     LOAD SAVED DATA
  ======================================================= */

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    if (saved.step1_company) {
      setCompanyName(
        saved.step1_company.companyName || ""
      );

      setCompanyType(
        saved.step1_company.companyType || ""
      );

      setAddress(
        saved.step1_company.address || ""
      );

      setProvinceId(saved.step1_company.provinceId || "");
      setProvinceName(saved.step1_company.provinceName || "");
      setRegencyId(saved.step1_company.regencyId || "");
      setRegencyName(saved.step1_company.regencyName || "");
      const savedLatitude = Number(saved.step1_company.latitude);
      const savedLongitude = Number(saved.step1_company.longitude);
      if (Number.isFinite(savedLatitude) && Number.isFinite(savedLongitude)) {
        setLatitude(savedLatitude);
        setLongitude(savedLongitude);
        setLocationSet(true);
      }

      setNpwp(
        saved.step1_company.npwp || ""
      );

      setNib(
        saved.step1_company.nib || ""
      );
    }
  }, []);

  /* =======================================================
     VALIDATION
  ======================================================= */

  const isNibValid = /^\d{13}$/.test(nib);
  const isNpwpValid = /^\d{15}$/.test(npwp);

  const isValid =
    Boolean(companyName.trim()) &&
    Boolean(companyType) &&
    Boolean(provinceId) &&
    Boolean(regencyId) &&
    locationSet &&
    Boolean(address.trim()) &&
    isNpwpValid &&
    isNibValid;

  /* =======================================================
     NEXT
  ======================================================= */

  const handleNext = () => {
    if (!isValid) return;

    const payload = {
      companyName,
      companyType,
      address,
      provinceId,
      provinceName,
      regencyId,
      regencyName,
      latitude,
      longitude,
      npwp,
      nib,
    };

    const prev = JSON.parse(
      localStorage.getItem("onboarding_setup") || "{}"
    );

    const next = {
      ...prev,
      setup_type: "company",
      step1_company: payload,
    };
    // The setup draft is shared with Tenant onboarding; remove stale Tenant
    // payment data so it cannot redirect Company checkout to the Tenant API.
    delete next.tenant_application;
    localStorage.setItem("onboarding_setup", JSON.stringify(next));

    router.push("/setup-awal/step2-bidang-usaha");
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <OnboardingLayout step={1} totalSteps={7}>
      <>
      <OnboardingCard>

        {/* =================================================
            BACK / CLOSE
        ================================================= */}

        <div className="absolute right-6 top-6 sm:right-8 sm:top-8">
          <IconAction
            variant="close"
            onClick={() =>
              router.push("/products")
            }
          />
        </div>

        {/* =================================================
            HEADER
        ================================================= */}

        <OnboardingHeader
          eyebrow="LANGKAH 01 · PERUSAHAAN"
          title="Identitas Perusahaan"
          subtitle="Lengkapi informasi utama perusahaan Anda untuk memulai setup dashboard."
        />

        {/* =================================================
            FORM
        ================================================= */}

        <div className="flex-1 space-y-5">

          <TextInput
            label="Nama Perusahaan"
            value={companyName}
            onChange={(value) =>
              setCompanyName(String(value))
            }
            placeholder="Bisnis Indonesia"
          />

          <SearchableSelect
            label="Bentuk Badan Usaha"
            placeholder="Pilih Bentuk Badan Usaha"
            value={companyType}
            onChange={(value) =>
              setCompanyType(value as string)
            }
            options={companyTypes.map((company) => ({
              label: company.nama,
              value: company.kode,
            }))}
          />

          {companyType && (
            <section className="rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)]/35 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                  <Building2 size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-[var(--fg)]">Biaya {selectedCompanyType?.nama || "Company Type"}</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-soft)]">Dikenakan per Company, tidak dikalikan dengan jumlah unit usaha.</p>
                </div>
              </div>

              {pricesLoading ? (
                <p className="mt-4 text-xs text-[var(--text-soft)]">Memuat tarif berlangganan…</p>
              ) : pricesError ? (
                <p className="mt-4 text-xs leading-5 text-amber-700 dark:text-amber-300">{pricesError}</p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {([
                    { cycle: "MONTHLY" as const, label: "Bulanan", icon: CalendarDays },
                    { cycle: "YEARLY" as const, label: "Tahunan", icon: CircleDollarSign },
                  ]).map(({ cycle, label, icon: Icon }) => {
                    const amount = getCyclePrice(cycle);
                    return (
                      <div key={cycle} className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface)]/80 px-3 py-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-soft)]">
                          <Icon size={13} className="text-[var(--brand-primary)]" />
                          {label}
                        </div>
                        <p className="mt-1.5 text-sm font-bold tabular-nums text-[var(--fg)]">
                          {amount === null ? "Belum tersedia" : formatRupiah(amount)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* =================================================
              INFORMATION
          ================================================= */}

          <div
            className="
              rounded-2xl
              border
              border-[var(--brand-primary)]
              bg-[var(--brand-primary-soft)]
              px-4
              py-3
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            <strong className="text-[var(--fg)]">
              Catatan:
            </strong>{" "}
            Data perusahaan akan digunakan untuk invoice,
            dokumen sistem, dan identitas dashboard premium
            Anda.
          </div>

          {/* =================================================
              TAX & BUSINESS ID
          ================================================= */}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <TextInput
              label="NPWP Perusahaan"
              value={formatNpwp(npwp)}
              onChange={(value) =>
                setNpwp(
                  String(value)
                    .replace(/\D/g, "")
                    .slice(0, 15)
                )
              }
              placeholder="__.___.___._-___.___"
            />

            <TextInput
              label="NIB"
              value={nib}
              onChange={(value) =>
                setNib(
                  String(value)
                    .replace(/\D/g, "")
                    .slice(0, 13)
                )
              }
              placeholder="Nomor Induk Berusaha"
            />

          </div>

          {/* =================================================
              ADDRESS
          ================================================= */}

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SearchableSelect
                label="Provinsi"
                placeholder="Pilih provinsi"
                searchPlaceholder="Cari provinsi..."
                emptyMessage="Provinsi tidak ditemukan"
                fetchUrl={`${API_URL}/wilayah/provinsi`}
                valueKey="id"
                labelKey="name"
                value={provinceId}
                onChange={(selected, item) => {
                  setProvinceId(selected || "");
                  setProvinceName(item?.name || "");
                  setRegencyId("");
                  setRegencyName("");
                }}
              />
              <SearchableSelect
                label="Kabupaten / Kota"
                placeholder="Pilih kabupaten/kota"
                searchPlaceholder="Cari kabupaten/kota..."
                emptyMessage="Kabupaten/kota tidak ditemukan"
                disabled={!provinceId}
                fetchUrl={provinceId ? `${API_URL}/wilayah/kabupaten?provinsi_id=${provinceId}` : undefined}
                valueKey="id"
                labelKey="name"
                value={regencyId}
                onChange={(selected, item) => {
                  setRegencyId(selected || "");
                  setRegencyName(item?.name || "");
                }}
              />
            </div>

            <TextAreaInput
              label="Alamat Lengkap Perusahaan"
              value={address}
              onChange={setAddress}
              placeholder="Nama jalan, nomor, gedung, atau patokan"
              rows={2}
            />

            <section className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><MapPin size={18} /></span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--fg)]">Titik lokasi perusahaan <span className="text-rose-500">*</span></h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih titik lokasi perusahaan pada peta agar alamat dapat diverifikasi dengan tepat.</p>
                  {locationSet && <p className="mt-1 text-[11px] font-medium tabular-nums text-[var(--brand-primary)]">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>}
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)]">
                <MapPicker
                  lat={latitude}
                  lng={longitude}
                  onChange={(nextLatitude, nextLongitude) => {
                    setLatitude(nextLatitude);
                    setLongitude(nextLongitude);
                    setLocationSet(true);
                  }}
                />
              </div>
              {!locationSet && <p className="text-xs font-medium text-amber-700 dark:text-amber-300">Klik peta untuk menetapkan titik lokasi perusahaan.</p>}
            </section>
          </div>

        </div>

      </OnboardingCard>
      <StickyActionCard
        className="mt-4"
        showInfo={false}
        actionsClassName="w-full"
        action={<ActionButton className="w-full" icon={ArrowRight} disabled={!isValid} onClick={handleNext}>Lanjut ke Bidang Usaha</ActionButton>}
      />
      </>
    </OnboardingLayout>
  );
}
