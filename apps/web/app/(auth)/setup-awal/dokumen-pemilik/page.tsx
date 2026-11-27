//===========================================================
// Shared tenant/company identity document step for onboarding submissions.
//===========================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, ShieldCheck, UploadCloud, UserRound } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import UploadField from "@/components/ui/forms/UploadField";
import SelfieCameraUpload from "@/shared/setup-awal/components/SelfieCameraUpload";
import { getIdentityDraftStorageKey, isIdentityUploadOwnedByUser } from "@/shared/setup-awal/utils/identity-draft";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";
import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";

type VerificationForm = {
  full_name_ktp: string;
  phone: string;
  nik: string;
  birth_date: string;
  address_ktp: string;
  ktp_photo_url: string;
  selfie_photo_url: string;
};

type ProfileData = {
  id?: string | null;
  user_id?: string | null;
  full_name?: string | null;
  nama?: string | null;
  nama_lengkap?: string | null;
  phone?: string | null;
  nik?: string | null;
  NIK?: string | null;
  tanggal_lahir?: string | null;
  birth_date?: string | null;
  date_of_birth?: string | null;
  address?: string | null;
  alamat_rumah?: string | null;
  alamat?: string | null;
  address_line?: string | null;
};

type PreviousVerification = VerificationForm & {
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejection_reason?: string | null;
} | null;

const emptyForm: VerificationForm = {
  full_name_ktp: "",
  phone: "",
  nik: "",
  birth_date: "",
  address_ktp: "",
  ktp_photo_url: "",
  selfie_photo_url: "",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const API_ORIGIN = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");
const LEGACY_IDENTITY_DRAFT_KEY = "aruna:store-onboarding:identity-draft";
const TENANT_REVIEWED_DOCUMENTS_KEY = "aruna:tenant-onboarding:reviewed-documents-request";

function absoluteUploadUrl(url: string) {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `${API_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
}

export default function VerificationSubmitPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "tenant" ? "tenant" : "company";
  const reviewRequestId = searchParams.get("reviewRequestId") || "";
  const [form, setForm] = useState<VerificationForm>(emptyForm);
  const [previous, setPrevious] = useState<PreviousVerification>(null);
  const [identityDraftStorageKey, setIdentityDraftStorageKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [nextPath, setNextPath] = useState("/setup-awal/payment/method?mode=company");

  const loadFormData = useCallback(async () => {
    setError("");
    try {
      const requestedNext = searchParams.get("next") || (mode === "tenant" ? "/setup-awal/tenant-create" : "/setup-awal/verification-menunggu");
      const safeNext = requestedNext.startsWith("/") && !requestedNext.startsWith("//")
        ? requestedNext
        : mode === "tenant" ? "/setup-awal/tenant-create" : "/setup-awal/verification-menunggu";
      setNextPath(safeNext);

      const [profileResponse, verificationResponse] = await Promise.all([
        fetch(`${API_URL}/user/profile`, { credentials: "include", cache: "no-store" }),
        fetch(`${API_URL}/user/verification`, { credentials: "include", cache: "no-store" }),
      ]);
      const profileBody = await profileResponse.json().catch(() => null);
      const verificationBody = await verificationResponse.json().catch(() => null);
      if (!profileResponse.ok) throw new Error(profileBody?.message || "Biodata gagal dimuat.");
      if (!verificationResponse.ok) throw new Error(verificationBody?.message || "Data pengajuan verifikasi gagal dimuat.");

      const profileSource = profileBody?.profile ?? profileBody?.data?.profile ?? profileBody?.data ?? profileBody ?? {};
      const currentUserId = String(profileSource.id || profileSource.user_id || "").trim();
      const storageKey = getIdentityDraftStorageKey(currentUserId);
      setIdentityDraftStorageKey(storageKey);
      // The old key was shared by every account in this browser session.
      sessionStorage.removeItem(LEGACY_IDENTITY_DRAFT_KEY);
      const profile = {
        ...profileSource,
        full_name: profileSource.full_name || profileSource.nama_lengkap || profileSource.nama || "",
        phone: String(profileSource.phone || profileSource.no_hp || "").replace(/\D/g, ""),
        nik: String(profileSource.nik || profileSource.NIK || "").replace(/\D/g, ""),
        tanggal_lahir: profileSource.tanggal_lahir || profileSource.birth_date || profileSource.date_of_birth || "",
        address: profileSource.address || profileSource.alamat_rumah || profileSource.alamat || profileSource.address_line || "",
      } as ProfileData;
      const profileAddress = profile.address || "";
      const last = verificationBody as PreviousVerification;
      const complete = Boolean(
        profile.full_name?.trim() &&
          /^\d{16}$/.test(profile.nik?.trim() || "") &&
          profile.tanggal_lahir &&
          profileAddress.trim(),
      );
      if (!complete) {
        const resumePath = `/setup-awal/dokumen-pemilik?mode=${mode}&next=${encodeURIComponent(safeNext)}`;
        router.replace(`/profile/data-diri?next=${encodeURIComponent(resumePath)}`);
        return;
      }

      setPrevious(last);
      let savedDraft: { ktp_photo_url?: string; selfie_photo_url?: string } | null = null;
      try {
        savedDraft = storageKey ? JSON.parse(sessionStorage.getItem(storageKey) || "null") : null;
      } catch {
        if (storageKey) sessionStorage.removeItem(storageKey);
      }
      const savedKtpPhoto = isIdentityUploadOwnedByUser(savedDraft?.ktp_photo_url, currentUserId, API_ORIGIN)
        ? savedDraft?.ktp_photo_url || ""
        : "";
      const savedSelfiePhoto = isIdentityUploadOwnedByUser(savedDraft?.selfie_photo_url, currentUserId, API_ORIGIN)
        ? savedDraft?.selfie_photo_url || ""
        : "";
      const previousKtpPhoto = last?.status !== "REJECTED" && isIdentityUploadOwnedByUser(last?.ktp_photo_url, currentUserId, API_ORIGIN)
        ? last?.ktp_photo_url || ""
        : "";
      const previousSelfiePhoto = last?.status !== "REJECTED" && isIdentityUploadOwnedByUser(last?.selfie_photo_url, currentUserId, API_ORIGIN)
        ? last?.selfie_photo_url || ""
        : "";
      setForm({
        full_name_ktp: profile.full_name || "",
        phone: String(profile.phone || "").replace(/\D/g, ""),
        nik: profile.nik || "",
        birth_date: profile.tanggal_lahir?.slice(0, 10) || "",
        address_ktp: profileAddress,
        ktp_photo_url: savedKtpPhoto || previousKtpPhoto,
        selfie_photo_url: savedSelfiePhoto || previousSelfiePhoto,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data verifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [mode, router, searchParams]);

  useEffect(() => { void loadFormData(); }, [loadFormData]);

  const update = (key: keyof VerificationForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const missingProfileData = !form.full_name_ktp.trim() || form.phone.length < 6 || !/^\d{16}$/.test(form.nik) || !form.birth_date || !form.address_ktp.trim();

  const handleSubmit = async () => {
    setError("");
    if (missingProfileData) return setError("Lengkapi nama, nomor HP, NIK, tanggal lahir, dan alamat di Biodata Pribadi terlebih dahulu.");
    if (!form.ktp_photo_url || !form.selfie_photo_url) return setError("Unggah foto KTP dan selfie dengan KTP terlebih dahulu.");

    setSaving(true);
    try {
      if (identityDraftStorageKey) {
        sessionStorage.setItem(identityDraftStorageKey, JSON.stringify({
          ktp_photo_url: form.ktp_photo_url,
          selfie_photo_url: form.selfie_photo_url,
          saved_at: new Date().toISOString(),
        }));
      }

      // Tenant applications carry these document URLs in the tenant request.
      // Company applications are submitted through the user verification record.
      if (mode === "company" && previous?.status !== "PENDING" && previous?.status !== "APPROVED") {
        const response = await fetch(`${API_URL}/user/verification/submit`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ktp_photo_url: form.ktp_photo_url,
            selfie_photo_url: form.selfie_photo_url,
          }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.message || "Dokumen identitas gagal disimpan.");
        }
      }

      if (mode === "company") {
        const setup = JSON.parse(localStorage.getItem("onboarding_setup") || "{}");
        const companyData = setup.step1_company;
        const units = setup.step3_units;
        const pricing = setup.step4_pricing;
        if (!companyData || !units || !pricing) {
          throw new Error("Data perusahaan, unit usaha, dan ringkasan biaya belum lengkap. Periksa kembali langkah sebelumnya.");
        }
        const company = {
          nama_perusahaan: companyData.companyName || companyData.nama_perusahaan || "",
          bentuk_usaha: companyData.companyType || companyData.bentuk_usaha || "",
          alamat: companyData.address || companyData.alamat || "",
          npwp: companyData.npwp || "",
          nib: companyData.nib || "",
          provinsi_id: companyData.provinsi_id || companyData.provinceId || "",
          provinsi_name: companyData.provinsi_name || companyData.provinceName || "",
          kabupaten_id: companyData.kabupaten_id || companyData.regencyId || "",
          kabupaten_name: companyData.kabupaten_name || companyData.regencyName || "",
          latitude: companyData.latitude ?? null,
          longitude: companyData.longitude ?? null,
        };
        const payload = new FormData();
        payload.append("stage", "verification");
        payload.append("company", JSON.stringify(company));
        payload.append("unit_usaha", JSON.stringify(units));
        payload.append("pricing", JSON.stringify(pricing));
        const reviewResponse = await fetch(`${API_URL}/system/setup-awal/submit`, {
          method: "POST",
          credentials: "include",
          body: payload,
        });
        const reviewBody = await reviewResponse.json().catch(() => null);
        if (!reviewResponse.ok) throw new Error(reviewBody?.message || "Pengajuan verifikasi perusahaan gagal dikirim.");
        router.replace("/setup-awal/verification-menunggu");
        return;
      }

      if (reviewRequestId) {
        sessionStorage.setItem(TENANT_REVIEWED_DOCUMENTS_KEY, reviewRequestId);
      }
      router.replace(nextPath);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Dokumen gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <OnboardingLayout step={mode === "tenant" ? 3 : 6} totalSteps={7} hideProgress={mode === "tenant"}><div className="mx-auto w-full max-w-5xl space-y-5">{mode === "tenant" && <TenantSetupStepper currentStep={3} />}<GlassCard className="p-8 text-center text-sm text-[var(--text-soft)]">Menyiapkan data verifikasi…</GlassCard></div></OnboardingLayout>;

  return (
    <OnboardingLayout step={mode === "tenant" ? 3 : 6} totalSteps={7} hideProgress={mode === "tenant"}>
    <div className={mode === "tenant" ? "mx-auto w-full max-w-5xl space-y-5" : "space-y-5"}>
      {mode === "tenant" && <TenantSetupStepper currentStep={3} />}
      <GlassCard className="!rounded-3xl !p-5 sm:!p-7">
        <div>
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">DOKUMEN PENGAJUAN USAHA</p>
            <h3 className="mt-1 text-base font-bold text-[var(--fg)]">Dokumen Pemilik</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">Unggah KTP dan selfie pemilik. Data usaha dan dokumen akan ditinjau admin sebelum pembayaran dibuka.</p>
          </div>
          {previous?.status === "REJECTED" && <div className="mb-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-5 text-[var(--fg)]">
            <p className="font-bold text-amber-700 dark:text-amber-300">Dokumen sebelumnya perlu diperbarui</p>
            <p className="mt-1 text-[var(--text-soft)]">Unggah atau ambil foto KTP dan selfie terbaru. Setelah diganti, foto terbaru yang akan dikirim untuk peninjauan ulang.</p>
            {previous.rejection_reason && <p className="mt-2">Catatan peninjau: {previous.rejection_reason}</p>}
          </div>}
          {mode === "tenant" && reviewRequestId && <div className="mb-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-5 text-[var(--fg)]">
            <p className="font-bold text-amber-700 dark:text-amber-300">Perbarui dokumen untuk pengajuan ulang</p>
            <p className="mt-1 text-[var(--text-soft)]">Anda dapat mengambil foto baru dengan kamera atau memilih foto pengganti dari perangkat. Foto yang tersimpan setelah langkah ini akan digunakan pada pengajuan ulang.</p>
          </div>}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[var(--fg)]"><UploadCloud size={16} className="text-[var(--brand-primary)]" />Identitas KTP</div>
              <UploadField label="Foto sisi depan KTP" description="Unggah satu foto sisi depan KTP yang asli dan terbaca." value={absoluteUploadUrl(form.ktp_photo_url)} uploadPath={`${API_URL}/user/verification/ktp`} fieldName="ktp" accept="image/jpeg,image/png,image/webp" maxSizeMB={5} onUploaded={(url) => update("ktp_photo_url", url)} />
            </div>
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/35 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[var(--fg)]"><UserRound size={16} className="text-[var(--brand-primary)]" />Foto selfie</div>
              <SelfieCameraUpload value={absoluteUploadUrl(form.selfie_photo_url)} onUploaded={(url) => update("selfie_photo_url", url)} />
            </div>
          </div>
        </div>

        {error && <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs leading-5 text-rose-700 dark:text-rose-300"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</div>}

      </GlassCard>

      <StickyActionCard
        icon={<ShieldCheck size={17} />}
        title="Lengkapi dokumen pengajuan usaha"
        description="KTP dan selfie penanggung jawab diperlukan sebelum pengajuan toko atau perusahaan dikirim."
        className="w-full"
        actionsClassName="flex-col-reverse sm:flex-row [&>button]:w-full sm:[&>button]:w-auto"
        actions={
          <>
            <ActionButton variant="outline" disabled={saving} onClick={() => router.push(mode === "tenant" ? "/setup-awal/tenant-create" : "/setup-awal/step4-pricing")}>
              <span className="inline-flex items-center gap-2"><ArrowLeft size={15} />Kembali ke Data Usaha</span>
            </ActionButton>
            <ActionButton variant="primary" loading={saving} disabled={missingProfileData || !form.ktp_photo_url || !form.selfie_photo_url} onClick={() => void handleSubmit()}>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} />{mode === "company" ? "Kirim untuk Verifikasi" : "Simpan & lanjutkan"}</span>
            </ActionButton>
          </>
        }
      />
    </div>
    </OnboardingLayout>
  );
}
