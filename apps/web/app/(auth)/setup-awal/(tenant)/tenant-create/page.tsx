//======================================================
// apps/web/app/(auth)/setup-awal/(tenant)/tenant-create/page.tsx
//======================================================

"use client";

import {
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";

import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Link2,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import MapPicker from "@/components/ui/common/MapPicker";
import { getIdentityDraftStorageKey } from "@/shared/setup-awal/utils/identity-draft";

// =====================================================
// API
// =====================================================

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";
const LEGACY_IDENTITY_DRAFT_KEY = "aruna:store-onboarding:identity-draft";
const TENANT_REVIEWED_DOCUMENTS_KEY = "aruna:tenant-onboarding:reviewed-documents-request";
const TENANT_FORM_DRAFT_KEY = "aruna:tenant-onboarding:form-draft";

type IdentityDraft = { ktp_photo_url?: string; selfie_photo_url?: string };

// =====================================================
// PAGE
// =====================================================

export default function TenantCreatePage() {
  const router = useRouter();

  // ===================================================
  // STATE
  // ===================================================

  const [name, setName] =
    useState("");

  const [slug, setSlug] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [provinsiId, setProvinsiId] =
    useState("");

  const [provinsiName, setProvinsiName] =
    useState("");

  const [kabupatenId, setKabupatenId] =
    useState("");

  const [kabupatenName, setKabupatenName] =
    useState("");

  const [latitude, setLatitude] = useState(-2.533);
  const [longitude, setLongitude] = useState(140.718);
  const [locationSet, setLocationSet] = useState(false);

  const [businessFieldId, setBusinessFieldId] = useState("");
  const [businessFieldName, setBusinessFieldName] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [identityDraft, setIdentityDraft] = useState<IdentityDraft>({});
  const [rejectedApplicationId, setRejectedApplicationId] = useState("");
  const [rejectedDocumentsReviewed, setRejectedDocumentsReviewed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const checkIdentity = async () => {
      try {
        const redirect = await getIdentityRedirect("/setup-awal/tenant-create");
        if (!cancelled && redirect) router.replace(redirect);
      } catch {
        if (!cancelled) router.replace("/entry");
      }
    };
    void checkIdentity();
    return () => { cancelled = true; };
  }, [router]);

  useEffect(() => {
    let active = true;
    const loadInitialData = async () => {
      const [profileResult, applicationResult] = await Promise.allSettled([
        fetch("/api/user/profile", { credentials: "include", cache: "no-store" })
          .then((response) => response.ok ? response.json() : null),
        fetch(`${API_URL}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" })
          .then((response) => response.ok ? response.json() : null),
      ]);

      if (!active) return;

      // Isi lokasi toko dari biodata pribadi agar user tidak perlu mengetik ulang.
      // Kolom tetap dapat diedit jika lokasi toko berbeda dari alamat rumah.
      const profile = profileResult.status === "fulfilled" ? profileResult.value : null;
      const identityDraftStorageKey = getIdentityDraftStorageKey(profile?.id || profile?.user_id);
      // Drop old account-agnostic drafts so they cannot leak between signed-in accounts.
      sessionStorage.removeItem(LEGACY_IDENTITY_DRAFT_KEY);
      setAddress(profile?.address || profile?.alamat_rumah || "");
      setProvinsiId(profile?.provinsi_id ? String(profile.provinsi_id) : "");
      setProvinsiName(profile?.provinsi_name || "");
      setKabupatenId(profile?.kabupaten_id ? String(profile.kabupaten_id) : "");
      setKabupatenName(profile?.kabupaten_name || "");

      // Data pengajuan yang ditolak menjadi sumber utama saat user mengajukan ulang.
      const body = applicationResult.status === "fulfilled" ? applicationResult.value : null;
      const application = body?.application;
      const rejectedId = application?.status === "REJECTED" ? String(application.id || "") : "";
      setRejectedApplicationId(rejectedId);
      const hasReviewedRejectedDocuments = Boolean(
        rejectedId && sessionStorage.getItem(TENANT_REVIEWED_DOCUMENTS_KEY) === rejectedId,
      );
      setRejectedDocumentsReviewed(hasReviewedRejectedDocuments);
      let storedIdentity: Partial<IdentityDraft> = {};
      try {
        storedIdentity = identityDraftStorageKey
          ? JSON.parse(sessionStorage.getItem(identityDraftStorageKey) || "{}")
          : {};
      } catch {
        if (identityDraftStorageKey) sessionStorage.removeItem(identityDraftStorageKey);
      }
      // Keep a locally uploaded replacement ahead of the photo URLs on the
      // rejected application, so returning from the document step uses the new files.
      const savedIdentity = application?.status === "REJECTED"
        ? storedIdentity.ktp_photo_url && storedIdentity.selfie_photo_url
          ? storedIdentity
          : application.ktp_photo_url && application.selfie_photo_url
            ? { ktp_photo_url: application.ktp_photo_url, selfie_photo_url: application.selfie_photo_url }
            : {}
        : storedIdentity;
      setIdentityDraft(savedIdentity);
      if (savedIdentity.ktp_photo_url && savedIdentity.selfie_photo_url) {
        if (identityDraftStorageKey) sessionStorage.setItem(identityDraftStorageKey, JSON.stringify(savedIdentity));
      } else if (application?.status === "REJECTED") {
        if (identityDraftStorageKey) sessionStorage.removeItem(identityDraftStorageKey);
      }
      let storedForm: any = null;
      try {
        storedForm = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "null");
      } catch {
        sessionStorage.removeItem(TENANT_FORM_DRAFT_KEY);
      }
      const source = application?.status === "REJECTED" ? { ...application, ...storedForm } : storedForm;
      if (application?.status === "WAITING_PAYMENT") {
        router.replace("/setup-awal/payment");
        return;
      }
      if (application?.status === "WAITING_VERIFICATION" || application?.status === "PENDING") {
        router.replace("/setup-awal/tenant-waiting-approval");
        return;
      }
      const accountName = String(
        profile?.full_name || profile?.nama_lengkap || profile?.nama || "",
      ).trim();
      const initialStoreName = String(
        source?.store_name || source?.name || accountName,
      ).trim();
      setName(initialStoreName);
      setSlug(String(source?.slug || slugify(initialStoreName)));
      const selectedFieldId = String(source?.bidang_usaha_id || "");
      const selectedFieldName = String(source?.bidang_usaha_name || source?.bidang_usaha_nama || "");
      if (!selectedFieldId) {
        router.replace("/setup-awal/tenant-bidang-usaha");
        return;
      }
      setBusinessFieldId(selectedFieldId);
      setBusinessFieldName(selectedFieldName);
      if (!source) return;

      setAddress(source.address || profile?.address || profile?.alamat_rumah || "");
      setProvinsiId(String(source.provinsi_id || source.provinceId || profile?.provinsi_id || ""));
      setProvinsiName(source.provinsi_name || source.provinceName || profile?.provinsi_name || "");
      setKabupatenId(String(source.kabupaten_id || source.districtId || profile?.kabupaten_id || ""));
      setKabupatenName(source.kabupaten_name || source.districtName || profile?.kabupaten_name || "");
      const savedLatitude = Number(source.latitude);
      const savedLongitude = Number(source.longitude);
      if (source.latitude != null && source.longitude != null && Number.isFinite(savedLatitude) && Number.isFinite(savedLongitude)) {
        setLatitude(savedLatitude);
        setLongitude(savedLongitude);
        setLocationSet(true);
      }
    };

    void loadInitialData();
    return () => { active = false; };
  }, []);

  // ===================================================
  // VALIDATION
  // ===================================================

  const businessDataValid =
    Boolean(businessFieldId) &&
    name.trim().length >= 3 &&
    slug.trim().length >= 3 &&
    address.trim().length >= 3 &&
    provinsiId !== "" &&
    kabupatenId !== "" &&
    locationSet &&
    Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 &&
    Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
  const isValid = businessDataValid && Boolean(identityDraft.ktp_photo_url && identityDraft.selfie_photo_url);

  // ===================================================
  // SLUGIFY
  // ===================================================

  function slugify(
    value: string,
  ) {
    return value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(
        /[^a-z0-9-]/g,
        "",
      )
      .replace(
        /-+/g,
        "-",
      );
  }

  // ===================================================
  // NAME CHANGE
  // ===================================================

  const handleNameChange = (
    value: string,
  ) => {
    setName(value);

    if (
      !slug ||
      slug === slugify(name)
    ) {
      setSlug(
        slugify(value),
      );
    }
  };

  // ===================================================
  // SLUG CHANGE
  // ===================================================

  const handleSlugChange = (
    value: string,
  ) => {
    setSlug(
      slugify(value),
    );
  };

  // ===================================================
  // SUBMIT
  // ===================================================

  const handleSubmit =
    async () => {
      if (
        !businessDataValid ||
        loading
      ) {
        return;
      }

      const rejectedDocsNeedReview = Boolean(
        rejectedApplicationId && !rejectedDocumentsReviewed,
      );
      if (!identityDraft.ktp_photo_url || !identityDraft.selfie_photo_url || rejectedDocsNeedReview) {
        let savedBillingPeriod = "yearly";
        try {
          const previousDraft = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "{}");
          if (previousDraft.billing_period === "monthly" || previousDraft.billing_period === "yearly") savedBillingPeriod = previousDraft.billing_period;
        } catch { /* use yearly as the default plan */ }
        sessionStorage.setItem(TENANT_FORM_DRAFT_KEY, JSON.stringify({
          name,
          slug,
          address,
          provinceId: provinsiId,
          provinceName: provinsiName,
          districtId: kabupatenId,
          districtName: kabupatenName,
          latitude,
          longitude,
          bidang_usaha_id: businessFieldId,
          bidang_usaha_name: businessFieldName,
          billing_period: savedBillingPeriod,
        }));
        const reviewParam = rejectedDocsNeedReview ? `&reviewRequestId=${encodeURIComponent(rejectedApplicationId)}` : "";
        router.push(`/setup-awal/dokumen-pemilik?mode=tenant&next=${encodeURIComponent("/setup-awal/tenant-create")}${reviewParam}`);
        return;
      }

      try {
        setLoading(true);
        setError("");

        if (!identityDraft?.ktp_photo_url || !identityDraft?.selfie_photo_url) {
          throw new Error("Lengkapi foto KTP dan selfie penanggung jawab pada formulir pengajuan toko.");
        }

        const saved = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "{}");
        const billingCycle = saved.billing_period === "monthly" ? "MONTHLY" : "YEARLY";
        const pricingResponse = await fetch(`${API_URL}/master/pricing-bidang-usaha`, { credentials: "include", cache: "no-store" });
        const pricingBody = await pricingResponse.json().catch(() => null);
        if (!pricingResponse.ok) throw new Error(pricingBody?.message || "Harga bidang usaha belum dapat dimuat.");
        const pricingList = Array.isArray(pricingBody) ? pricingBody : pricingBody?.data || [];
        const selectedPrice = pricingList.find((item: any) => String(item.bidang_usaha_id) === businessFieldId && String(item.billing_cycle).toUpperCase() === billingCycle && item.is_active !== false);
        const baseAmount = Number(selectedPrice?.final_price ?? selectedPrice?.price ?? 0);
        if (!selectedPrice || !Number.isFinite(baseAmount) || baseAmount <= 0) throw new Error("Harga bidang usaha untuk periode yang dipilih belum tersedia.");
        const taxResponse = await fetch(`${API_URL}/system/setup-awal/taxes`, { credentials: "include", cache: "no-store" });
        const taxBody = await taxResponse.json().catch(() => null);
        if (!taxResponse.ok) throw new Error(taxBody?.message || "Informasi PPN belum dapat dimuat.");
        const taxes = (Array.isArray(taxBody?.data) ? taxBody.data : Array.isArray(taxBody) ? taxBody : []).map((tax: any) => ({
          id: String(tax.id), code: String(tax.code || "PPN"), category: "PPN",
          type: String(tax.type || ""), name: String(tax.name || "PPN"), rate: Number(tax.rate || 0),
          amount: Math.round(baseAmount * Number(tax.rate || 0) / 100), tax_base: baseAmount,
        }));
        const taxAmount = taxes.reduce((sum: number, tax: any) => sum + tax.amount, 0);
        const total = baseAmount + taxAmount;
        const tenantApplication = {
          name: name.trim(), slug: slug.trim().toLowerCase(), description: "", address: address.trim(),
          provinsi_id: provinsiId || null, kabupaten_id: kabupatenId || null,
          latitude, longitude,
          bidang_usaha_id: businessFieldId,
          ktp_photo_url: identityDraft.ktp_photo_url, selfie_photo_url: identityDraft.selfie_photo_url,
          billing_cycle: billingCycle,
        };
        localStorage.setItem("onboarding_setup", JSON.stringify({
          setup_type: "tenant", step2_billing_period: saved.billing_period || "yearly",
          step4_pricing: {
            billing_period: saved.billing_period || "yearly",
            subtotal: baseAmount,
            taxes,
            tax_amount: taxAmount,
            total,
            detail: [{ id: businessFieldId, nama: businessFieldName, unitCount: 1, price_per_unit: baseAmount, subtotal: baseAmount }],
            addons: [],
          },
          tenant_application: tenantApplication,
        }));

        const response = await fetch(`${API_URL}/tenant/onboarding/submit`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tenantApplication),
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(body?.message || "Pengajuan verifikasi dokumen tenant gagal dikirim.");
        }
        sessionStorage.removeItem(TENANT_REVIEWED_DOCUMENTS_KEY);
        router.replace("/setup-awal/tenant-waiting-approval");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
                : "Terjadi kesalahan saat mengirim pengajuan toko.",
        );
      } finally {
        setLoading(false);
      }
    };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="mx-auto w-full max-w-5xl">
      <TenantSetupStepper currentStep={2} />

      {/* =================================================
          TOP CONTEXT
      ================================================= */}

      <div
        className="
          mb-8
          flex
          flex-col
          gap-5
          sm:flex-row
          sm:items-end
          sm:justify-between
        "
      >

        <div>

          <div
            className="
              mb-3
              flex
              items-center
              gap-2
            "
          >

            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-[var(--accent)]
                shadow-[0_0_12px_var(--accent)]
              "
            />

            <span
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.22em]
                text-[var(--accent)]
              "
            >
              Business Onboarding
            </span>

          </div>

          <h1
            className="
              text-3xl
              font-semibold
              tracking-tight
              text-[var(--fg)]
              sm:text-4xl
            "
          >
            Bangun ruang bisnis Anda.
          </h1>

          <p
            className="
              mt-3
              max-w-xl
              text-sm
              leading-6
              text-[var(--text-soft)]
            "
          >
            Siapkan identitas dasar
            toko Anda. Informasi ini
            akan menjadi fondasi awal
            Dashboard Standar Aruna.
          </p>

        </div>

        {/* PLAN */}

        <StatusPill
          status="info"
          label="Standard"
          size="sm"
          variant="soft"
          icon={
            <Store size={13} />
          }
        />

      </div>


      {/* =================================================
          PROGRESS
      ================================================= */}

      <div className="mb-7">

        <div
          className="
            mb-2
            flex
            items-center
            justify-between
          "
        >

          <span
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Pengajuan Toko
          </span>

          <span
            className="
              text-[10px]
              font-medium
              text-[var(--primary)]
            "
          >
            02 / 02
          </span>

        </div>

        <div
          className="
            h-1
            overflow-hidden
            rounded-full
            bg-[var(--border-soft)]
          "
        >

          <div
            className="
              h-full
              w-full
              rounded-full
              bg-gradient-to-r
              from-[var(--primary)]
              to-[var(--accent)]
            "
          />

        </div>

      </div>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div
          className="
            mb-6
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-red-500/20
            bg-red-500/[0.08]
            px-4
            py-3
            text-sm
            text-red-300
          "
        >

          <span
            className="
              flex
              h-5
              w-5
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-red-500/20
              text-xs
              font-bold
            "
          >
            !
          </span>

          <span>
            {error}
          </span>

        </div>
      )}


      {/* =================================================
          MAIN
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          items-stretch
          gap-5
          lg:grid-cols-[1.08fr_0.92fr]
        "
      >

        <GlassCard className="!rounded-2xl !p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconWrapper icon={BriefcaseBusiness} variant="primary" size={15} className="h-9 w-9 rounded-xl" />
              <div><p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--text-soft)]">Bidang Usaha</p><p className="mt-1 text-sm font-semibold text-[var(--fg)]">{businessFieldName || "Bidang usaha terpilih"}</p></div>
            </div>
            <ActionButton type="button" variant="secondary" onClick={() => router.push("/setup-awal/tenant-bidang-usaha")} className="h-9">Ubah pilihan</ActionButton>
          </div>
        </GlassCard>

        {/* =================================================
            FORM PANEL
        ================================================= */}

        <GlassCard
          mode="glass"
          className="
            h-full
            rounded-[28px]
            p-0
            shadow-[0_25px_80px_rgba(0,0,0,0.16)]
          "
        >

          {/* AMBIENT GLOW */}

          <div
            className="
              pointer-events-none
              absolute
              -left-24
              -top-24
              h-56
              w-56
              rounded-full
              bg-[var(--primary)]
              opacity-[0.08]
              blur-3xl
            "
          />

          <div
            className="
              relative
              p-6
              sm:p-7
            "
          >

            {/* =================================================
                SECTION HEADING
            ================================================= */}

            <div
              className="
                mb-7
                flex
                items-start
                justify-between
                gap-4
              "
            >

              <div
                className="
                  flex
                  min-w-0
                  items-start
                  gap-4
                "
              >

                <IconWrapper
                  icon={Store}
                  variant="primary"
                  size={19}
                  className="h-11 w-11 rounded-2xl"
                />

                <div className="min-w-0">

                  <h2
                    className="
                      text-base
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Identitas Toko
                  </h2>

                  <p
                    className="
                      mt-1
                      max-w-md
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Informasi utama yang
                    digunakan untuk mengenali
                    ruang bisnis Anda.
                  </p>

                </div>

              </div>

              <StatusPill
                status="pending"
                label="Belum aktif"
                size="xs"
                variant="soft"
              />

            </div>


            {/* =================================================
                FORM
            ================================================= */}

            <div className="space-y-5">

              {/* NAME */}

              <TextInput
                label="Nama Toko"
                value={name}
                onChange={
                  handleNameChange
                }
                placeholder="Contoh: Noken Papua Store"
                autoComplete="organization"
                disabled={loading}
                required
                iconLeft={
                  <Store size={17} />
                }
              />


              {/* SLUG */}

              <TextInput
                label="Identitas Toko"
                value={slug}
                onChange={
                  handleSlugChange
                }
                placeholder="noken-papua"
                autoComplete="off"
                disabled={loading}
                required
                iconLeft={
                  <Link2 size={17} />
                }
                helperText="Digunakan sebagai identitas URL toko Anda."
              />


              {/* ADDRESS */}

              <TextAreaInput
                label="Alamat Singkat"
                value={address}
                onChange={
                  setAddress
                }
                placeholder="Contoh: Jl. Trikora No. 12"
                disabled={loading}
                required
                rows={2}
                iconLeft={
                  <MapPin size={17} />
                }
              />

              <p className="-mt-3 text-xs leading-5 text-[var(--text-soft)]">
                Alamat dan wilayah diisi dari biodata pribadi. Silakan ubah jika alamat toko berbeda.
              </p>


              {/* REGION */}

              <div>

                <div
                  className="
                    mb-3
                    flex
                    items-center
                    justify-between
                  "
                >

                  <div>

                    <p
                      className="
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-[0.16em]
                        text-[var(--text-soft)]
                      "
                    >
                      Wilayah Operasional
                    </p>

                    <p
                      className="
                        mt-1
                        text-[11px]
                        text-[var(--text-soft)]
                      "
                    >
                      Tentukan lokasi utama toko Anda.
                    </p>

                  </div>

                  <MapPin
                    size={15}
                    className="
                      text-[var(--brand-primary)]
                    "
                  />

                </div>

                <div className="space-y-4">

                  <SearchableSelect
                    label="Provinsi"
                    placeholder="Pilih provinsi"
                    fetchUrl={`${API_URL}/wilayah/provinsi`}
                    value={provinsiId}
                    valueKey="id"
                    labelKey="name"
                    searchPlaceholder="Cari provinsi..."
                    emptyMessage="Provinsi tidak ditemukan"
                    disabled={loading}
                    required
                    icon={
                      <MapPin size={16} />
                    }
                    onChange={(
                      value,
                      item,
                    ) => {
                      setProvinsiId(
                        String(value || ""),
                      );

                      setProvinsiName(
                        item?.name || "",
                      );

                      setKabupatenId("");
                      setKabupatenName("");
                    }}
                  />

                  <SearchableSelect
                    label="Kabupaten / Kota"
                    placeholder={
                      provinsiId
                        ? "Pilih kabupaten / kota"
                        : "Pilih provinsi dulu"
                    }
                    fetchUrl={
                      `${API_URL}/wilayah/kabupaten?provinsi_id=${provinsiId || ""}`
                    }
                    value={kabupatenId}
                    valueKey="id"
                    labelKey="name"
                    searchPlaceholder="Cari kabupaten / kota..."
                    emptyMessage="Kabupaten / kota tidak ditemukan"
                    disabled={
                      loading ||
                      !provinsiId
                    }
                    required
                    icon={
                      <MapPin size={16} />
                    }
                    onChange={(
                      value,
                      item,
                    ) => {
                      setKabupatenId(
                        String(value || ""),
                      );

                      setKabupatenName(
                        item?.name || "",
                      );
                    }}
                  />

                </div>

              </div>

            </div>

          </div>

        </GlassCard>

        {/* =================================================
            BUSINESS PREVIEW
        ================================================= */}

        <GlassCard
          mode="glass"
          className="
            h-full
            rounded-[28px]
            border-[var(--brand-primary-soft)]
            bg-gradient-to-br
            from-[var(--brand-primary-soft)]
            via-[var(--surface)]
            to-transparent
            p-0
            shadow-[0_25px_80px_rgba(0,0,0,0.12)]
          "
        >

          {/* GLOW */}

          <div
            className="
              pointer-events-none
              absolute
              -right-28
              -top-28
              h-64
              w-64
              rounded-full
              bg-[var(--primary)]
              opacity-[0.10]
              blur-3xl
            "
          />

          <div
            className="
              relative
              flex
              h-full
              flex-col
              p-6
              sm:p-7
            "
          >

            {/* HEADER */}

            <div className="mb-7">

              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >

                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.22em]
                    text-[var(--primary)]
                  "
                >
                  Business Preview
                </p>

                <StatusPill
                  status="active"
                  label="Ready"
                  size="xs"
                  variant="soft"
                />

              </div>

              <h2
                className="
                  mt-2
                  text-xl
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Ruang bisnis Anda
              </h2>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                Identitas yang akan digunakan
                ketika toko Anda berhasil
                diaktifkan.
              </p>

            </div>


            {/* =================================================
                PREVIEW CARD
            ================================================= */}

            <div
              className="
                relative
                overflow-hidden
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                p-5
                shadow-2xl
              "
            >

              {/* TOP ACCENT */}

              <div
                className="
                  absolute
                  inset-x-0
                  top-0
                  h-px
                  bg-gradient-to-r
                  from-transparent
                  via-[var(--primary)]
                  to-transparent
                "
              />

              {/* CARD HEADER */}

              <div
                className="
                  mb-6
                  flex
                  items-center
                  justify-between
                "
              >

                <IconWrapper
                  icon={Store}
                  variant="primary"
                  size={21}
                  className="h-12 w-12 rounded-2xl"
                />

                <StatusPill
                  status="info"
                  label="Standard"
                  size="xs"
                  variant="soft"
                  icon={
                    <Store size={11} />
                  }
                />

              </div>


              {/* NAME */}

              <p
                className="
                  break-words
                  text-xl
                  font-semibold
                  tracking-tight
                  text-[var(--fg)]
                "
              >
                {name.trim() ||
                  "Nama Toko Anda"}
              </p>

              {/* SLUG */}

              <div
                className="
                  mt-2
                  flex
                  items-center
                  gap-1.5
                "
              >

                <Link2
                  size={11}
                  className="
                    shrink-0
                    text-[var(--text-soft)]
                  "
                />

                <p
                  className="
                    min-w-0
                    truncate
                    text-[11px]
                    text-[var(--text-soft)]
                  "
                >
                  {slug
                    ? `aruna/${slug}`
                    : "aruna/identitas-toko"}
                </p>

              </div>


              {/* LOCATION */}

              <div
                className="
                  mt-5
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-3.5
                "
              >

                <div
                  className="
                    flex
                    items-start
                    gap-3
                  "
                >

                  <IconWrapper
                    icon={MapPin}
                    variant="primary"
                    size={14}
                    className="h-8 w-8 rounded-xl"
                  />

                  <div className="min-w-0">

                    <p
                      className="
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-[0.15em]
                        text-[var(--text-soft)]
                      "
                    >
                      Lokasi
                    </p>

                    <p
                      className="
                        mt-1
                        break-words
                        text-[11px]
                        font-medium
                        leading-4
                        text-[var(--fg)]
                      "
                    >
                      {address.trim() ||
                        "Alamat toko Anda"}
                    </p>

                    {(provinsiName ||
                      kabupatenName) && (
                      <p
                        className="
                          mt-1
                          break-words
                          text-[10px]
                          leading-4
                          text-[var(--text-soft)]
                        "
                      >
                        {[
                          kabupatenName,
                          provinsiName,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}

                    {!provinsiName &&
                      !kabupatenName && (
                        <p
                          className="
                            mt-1
                            text-[10px]
                            text-[var(--text-soft)]
                          "
                        >
                          Wilayah belum dipilih
                        </p>
                      )}

                  </div>

                </div>

              </div>


              {/* DIVIDER */}

              <div
                className="
                  my-6
                  h-px
                  bg-[var(--border-soft)]
                "
              />


              {/* STATUS */}

              <div>

                <p
                  className="
                    text-[9px]
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Status Aktivasi
                </p>

                <div
                  className="
                    mt-2
                    flex
                    items-center
                    gap-2
                  "
                >

                  <span
                    className="
                      h-1.5
                      w-1.5
                      rounded-full
                      bg-[var(--primary)]
                      shadow-[0_0_10px_var(--primary)]
                    "
                  />

                  <span
                    className="
                      text-xs
                      font-semibold
                      text-[var(--primary)]
                    "
                  >
                    Siap diaktifkan
                  </span>

                </div>

              </div>

            </div>


            {/* =================================================
                BENEFITS
            ================================================= */}

            <div
              className="
                mt-5
                grid
                grid-cols-2
                gap-3
              "
            >

              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  p-3.5
                "
              >

                <IconWrapper
                  icon={CheckCircle2}
                  variant="success"
                  size={15}
                  className="h-8 w-8 rounded-xl"
                />

                <p
                  className="
                    mt-2
                    text-[10px]
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Identitas siap
                </p>

                <p
                  className="
                    mt-1
                    text-[9px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Data toko tersimpan
                  sebagai fondasi.
                </p>

              </div>


              <div
                className="
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  p-3.5
                "
              >

                <IconWrapper
                  icon={ShieldCheck}
                  variant="primary"
                  size={15}
                  className="h-8 w-8 rounded-xl"
                />

                <p
                  className="
                    mt-2
                    text-[10px]
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Terstruktur
                </p>

                <p
                  className="
                    mt-1
                    text-[9px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Lokasi dan identitas
                  tersimpan rapi.
                </p>

              </div>

            </div>


            {/* =================================================
                FINAL MESSAGE
            ================================================= */}

            <div
              className="
                mt-5
                flex
                items-center
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-3
              "
            >

              <IconWrapper
                icon={Check}
                variant="success"
                size={14}
                className="
                  h-8
                  w-8
                  rounded-full
                  bg-[var(--primary)]
                  text-[var(--primary-foreground)]
                "
                iconClassName="text-[var(--primary-foreground)]"
              />

              <div>

                <p
                  className="
                    text-[11px]
                    font-semibold
                    text-[var(--fg)]
                  "
                >
                  Satu langkah menuju dashboard
                </p>

                <p
                  className="
                    mt-0.5
                    text-[9px]
                    leading-4
                    text-[var(--text-soft)]
                  "
                >
                  Setelah berhasil,
                  Anda langsung masuk
                  ke Dashboard Standar.
                </p>

              </div>

            </div>

          </div>

        </GlassCard>

        <GlassCard mode="glass" className="!rounded-[28px] !p-5 sm:!p-6 lg:col-span-2">
          <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <IconWrapper icon={MapPin} variant="primary" size={17} className="h-10 w-10 rounded-2xl" />
                <div>
                  <h2 className="text-base font-semibold text-[var(--fg)]">Titik Lokasi Toko <span className="text-rose-500">*</span></h2>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Pilih posisi toko pada peta. Titik ini ikut tersimpan pada pengajuan dan ditinjau oleh Super Admin.</p>
                </div>
              </div>
              {locationSet ? (
                <span className="rounded-full border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)]/50 px-3 py-1.5 text-[11px] font-semibold tabular-nums text-[var(--brand-primary)]">
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </span>
              ) : (
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">Belum dipilih</span>
              )}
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
            {!locationSet && <p className="text-xs font-medium text-amber-700 dark:text-amber-300">Klik peta untuk menetapkan titik lokasi toko sebelum melanjutkan.</p>}
          </section>
        </GlassCard>

      </div>


      {/* =================================================
          ACTION BAR
      ================================================= */}

      <StickyActionCard
        className="mt-6"
        icon={<Store size={18} />}
        title="Data toko"
        description="Lengkapi identitas toko dan lokasi operasional sebelum melanjutkan."
        actionsClassName="!justify-between sm:!justify-end"
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <ActionButton type="button" variant="outline" onClick={() => router.push("/setup-awal/tenant-bidang-usaha")} className="justify-center">
              <ArrowLeft size={16} /> Kembali
            </ActionButton>
            <ActionButton type="button" loading={loading} disabled={!businessDataValid || loading} onClick={handleSubmit} className="justify-center">
              {loading ? "Memproses..." : rejectedApplicationId && !rejectedDocumentsReviewed ? "Perbarui dokumen" : isValid ? "Lanjutkan" : "Lanjut ke dokumen"}
              {!loading && <ArrowRight size={15} />}
            </ActionButton>
          </div>
        }
      />

    </div>
  );
}
