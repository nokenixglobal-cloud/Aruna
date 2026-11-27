"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles, Store } from "lucide-react";
import { getIdentityRedirect } from "@/lib/auth/identity-readiness";
import { getIcon } from "@/constants/icons";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import OnboardingCard from "@/components/setup-awal/OnboardingCard";
import OnboardingHeader from "@/components/setup-awal/OnboardingHeader";
import OnboardingLayout from "@/components/setup-awal/OnboardingLayout";
import TenantSetupStepper from "@/components/setup-awal/TenantSetupStepper";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const TENANT_FORM_DRAFT_KEY = "aruna:tenant-onboarding:form-draft";

type Pricing = {
  billing_cycle?: string;
  price?: number | null;
  final_price?: number | null;
  is_active?: boolean;
};

type MenuFeature = {
  id: string;
  label: string;
  icon?: string | null;
  order_number?: number;
  is_active?: boolean;
  is_visible?: boolean;
};

type BusinessField = {
  id: string;
  nama: string;
  keterangan?: string | null;
  description?: string | null;
  icon?: string | null;
  menus?: MenuFeature[];
  pricing?: Pricing[];
};

type BillingPeriod = "monthly" | "yearly";

const unwrap = (value: any) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const money = (value?: number | null) => value == null ? null : Number(value).toLocaleString("id-ID");

function priceFor(field: BusinessField, cycle: "MONTHLY" | "YEARLY") {
  const item = field.pricing?.find((price) => price.is_active !== false && price.billing_cycle?.toUpperCase() === cycle);
  return item ? item.final_price ?? item.price ?? null : null;
}

export default function TenantBusinessFieldPage() {
  const router = useRouter();
  const [fields, setFields] = useState<BusinessField[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scrollCarousel = (direction: "left" | "right") => {
    const element = carouselRef.current;
    if (!element) return;
    element.scrollBy({ left: direction === "left" ? -Math.max(element.clientWidth * 0.82, 320) : Math.max(element.clientWidth * 0.82, 320), behavior: "smooth" });
  };

  const handleBillingChange = (period: BillingPeriod) => {
    setBillingPeriod(period);
    try {
      const draft = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "{}");
      sessionStorage.setItem(TENANT_FORM_DRAFT_KEY, JSON.stringify({ ...draft, billing_period: period }));
    } catch {
      sessionStorage.setItem(TENANT_FORM_DRAFT_KEY, JSON.stringify({ billing_period: period }));
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const redirect = await getIdentityRedirect("/setup-awal/tenant-bidang-usaha");
        if (!active) return;
        if (redirect) { router.replace(redirect); return; }

        const [fieldResponse, pricingResponse, applicationResponse] = await Promise.all([
          fetch(`${API_URL}/master/public/business-fields`, { credentials: "include", cache: "no-store" }),
          fetch(`${API_URL}/master/pricing-bidang-usaha`, { credentials: "include", cache: "no-store" }),
          fetch(`${API_URL}/tenant/onboarding/mine`, { credentials: "include", cache: "no-store" }).catch(() => null),
        ]);
        const [fieldBody, pricingBody] = await Promise.all([
          fieldResponse.json().catch(() => null),
          pricingResponse.json().catch(() => null),
        ]);
        if (!fieldResponse.ok) throw new Error(fieldBody?.message || "Daftar bidang usaha gagal dimuat.");
        if (!pricingResponse.ok) throw new Error(pricingBody?.message || "Informasi harga bidang usaha gagal dimuat.");

        const pricingByField = new Map<string, Pricing[]>();
        unwrap(pricingBody).forEach((item: Pricing & { bidang_usaha_id?: string }) => {
          if (!item.bidang_usaha_id) return;
          const items = pricingByField.get(String(item.bidang_usaha_id)) || [];
          items.push(item);
          pricingByField.set(String(item.bidang_usaha_id), items);
        });
        const list: BusinessField[] = unwrap(fieldBody).map((item: any) => ({
          ...item,
          id: String(item.id),
          nama: item.nama || item.name || "Bidang usaha",
          pricing: pricingByField.get(String(item.id)) || [],
        })).sort((a: BusinessField, b: BusinessField) => a.nama.localeCompare(b.nama, "id", { sensitivity: "base" }));

        if (!active) return;
        setFields(list);
        let draft: any = {};
        try { draft = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "{}"); } catch { sessionStorage.removeItem(TENANT_FORM_DRAFT_KEY); }
        if (draft.billing_period === "monthly" || draft.billing_period === "yearly") {
          setBillingPeriod(draft.billing_period);
        }
        const applicationBody = applicationResponse?.ok ? await applicationResponse.json().catch(() => null) : null;
        const application = applicationBody?.application;
        if (application?.status === "WAITING_PAYMENT") { router.replace("/setup-awal/payment"); return; }
        if (["WAITING_VERIFICATION", "PENDING"].includes(application?.status)) { router.replace("/setup-awal/tenant-waiting-approval"); return; }
        if (application?.status === "APPROVED" && application.tenant_id) { router.replace(`/dashboard/${application.tenant_id}`); return; }
        const currentChoice = draft.bidang_usaha_id || (application?.status === "REJECTED" ? application.bidang_usaha_id : "");
        if (currentChoice) setSelectedId(String(currentChoice));
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Informasi bidang usaha gagal dimuat.");
      } finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [router]);

  const selected = useMemo(() => fields.find((field) => field.id === selectedId), [fields, selectedId]);
  const continueToStore = () => {
    if (!selected) { setError("Pilih satu bidang usaha untuk melanjutkan."); return; }
    setBusy(true);
    setError("");
    try {
      let draft: Record<string, unknown> = {};
      try { draft = JSON.parse(sessionStorage.getItem(TENANT_FORM_DRAFT_KEY) || "{}"); } catch { /* start with a clean draft */ }
      sessionStorage.setItem(TENANT_FORM_DRAFT_KEY, JSON.stringify({ ...draft, bidang_usaha_id: selected.id, bidang_usaha_name: selected.nama, billing_period: billingPeriod }));
      router.push("/setup-awal/tenant-create");
    } catch {
      setError("Pilihan bidang usaha belum dapat disimpan. Coba lagi.");
      setBusy(false);
    }
  };

  return <OnboardingLayout hideProgress>
    <TenantSetupStepper currentStep={1} />
    <OnboardingCard className="!min-h-0">
      <OnboardingHeader
        eyebrow="DASHBOARD STANDAR · LANGKAH 01"
        title="Pilih Bidang Usaha"
        subtitle="Pilih satu bidang usaha untuk toko Anda. Kartu menampilkan fitur dan harga yang tersedia."
        align="center"
      />

      <div className="mx-auto mt-5 w-full max-w-md">
        <p className="mb-2 text-center text-xs font-semibold text-[var(--text-soft)]">PERIODE BERLANGGANAN</p>
        <SegmentedControl
          options={[
            { value: "monthly", label: "Bulanan" },
            { value: "yearly", label: "Tahunan" },
          ]}
          value={billingPeriod}
          onChange={handleBillingChange}
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Sparkles size={17} /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--fg)]">{selected?.nama || "Pilih satu bidang usaha"}</p>
            <p className="text-xs text-[var(--text-soft)]">{selected ? "Bidang usaha ini akan digunakan untuk toko Anda." : "Satu Tenant menggunakan satu bidang usaha."}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--brand-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">{selected ? "1 dipilih" : "0 dipilih"}</span>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="mt-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--fg)]">Bidang usaha tersedia</p>
          <p className="mt-0.5 text-xs text-[var(--text-soft)]">Geser kartu untuk melihat pilihan lainnya.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => scrollCarousel("left")} disabled={loading || fields.length === 0} aria-label="Bidang usaha sebelumnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={17}/></button>
          <button type="button" onClick={() => scrollCarousel("right")} disabled={loading || fields.length === 0} aria-label="Bidang usaha berikutnya" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-soft)] shadow-sm transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-40"><ArrowRight size={17}/></button>
        </div>
      </div>

      <div ref={carouselRef} className="flex snap-x snap-mandatory gap-4 overflow-x-scroll scroll-smooth pb-3 [scrollbar-color:var(--border-soft)_var(--surface-soft)] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--border-soft)] [&::-webkit-scrollbar-thumb:hover]:bg-[var(--primary)] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[var(--surface-soft)]">
        {loading && Array.from({ length: 3 }, (_, index) => <div key={index} className="min-w-[290px] max-w-[290px] shrink-0 snap-start animate-pulse rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5"><div className="h-10 w-10 rounded-xl bg-[var(--border-soft)]"/><div className="mt-4 h-4 w-2/3 rounded bg-[var(--border-soft)]"/><div className="mt-3 h-3 w-full rounded bg-[var(--border-soft)]"/><div className="mt-6 h-16 rounded-xl bg-[var(--border-soft)]"/></div>)}
        {!loading && !error && fields.length === 0 && <div className="flex min-h-[180px] w-full items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-8 text-center text-sm text-[var(--text-soft)]">Belum ada bidang usaha aktif.</div>}
        {!loading && fields.map((field) => {
          const isSelected = selectedId === field.id;
          const FieldIcon = getIcon(field.icon);
          const features = (field.menus || []).filter((menu) => menu.is_active !== false && menu.is_visible !== false).sort((a, b) => (a.order_number || 0) - (b.order_number || 0));
          const monthly = priceFor(field, "MONTHLY");
          const yearly = priceFor(field, "YEARLY");
          const price = billingPeriod === "yearly" ? yearly : monthly;
          return <button key={field.id} type="button" onClick={() => { setSelectedId(field.id); setError(""); }} aria-pressed={isSelected}
            className={`group relative flex h-full min-h-[370px] min-w-[290px] max-w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${isSelected ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] shadow-lg shadow-[var(--brand-primary)]/10" : "border-[var(--border-soft)] bg-[var(--surface-soft)] hover:border-[var(--brand-primary-hover)] hover:shadow-md"}`}>
            {isSelected && <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-white"><Check size={14}/></span>}
            <div className="flex items-center gap-3 pr-8">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isSelected ? "bg-[var(--surface)] text-[var(--primary)]" : "bg-[var(--brand-primary-soft)] text-[var(--primary)]"}`}>{FieldIcon ? <FieldIcon size={20}/> : <Store size={20}/>}</span>
              <h2 className="text-sm font-bold text-[var(--fg)]">{field.nama}</h2>
            </div>
            <p className="mt-3 min-h-10 text-xs leading-5 text-[var(--text-soft)]">{field.description || field.keterangan || "Fitur usaha yang disesuaikan untuk bidang ini."}</p>
            {features.length > 0 && (
              <div className="mt-4 border-t border-[var(--border-soft)] pt-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-soft)]">Fitur tersedia</p>
                <div className="mt-2 space-y-1.5">
                  {features.slice(0, 4).map((menu) => {
                    const MenuIcon = getIcon(menu.icon);
                    return <div key={menu.id} className="flex items-center gap-2 text-xs text-[var(--fg)]"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--primary)]">{MenuIcon ? <MenuIcon size={13}/> : <Check size={13}/>}</span><span className="truncate">{menu.label}</span></div>;
                  })}
                  {features.length > 4 && <p className="pt-1 text-[11px] font-medium text-[var(--primary)]">+{features.length - 4} fitur lainnya</p>}
                </div>
              </div>
            )}
            <div className="mt-auto border-t border-[var(--border-soft)] pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">Harga {billingPeriod === "yearly" ? "tahunan" : "bulanan"}</p>
              <p className="mt-1 text-lg font-bold text-[var(--primary)]">{price == null ? "Belum tersedia" : `Rp ${money(price)}`}</p>
              {price != null && <p className="text-[10px] text-[var(--text-soft)]">per {billingPeriod === "yearly" ? "tahun" : "bulan"}</p>}
            </div>
          </button>;
        })}
      </div>

    </OnboardingCard>

    <StickyActionCard
      className="mt-5"
      icon={<Store size={18} />}
      title="Lanjutkan setup toko"
      description={selected ? `Bidang usaha dipilih: ${selected.nama}` : "Pilih satu bidang usaha sebelum mengisi identitas toko."}
      actionsClassName="!justify-between sm:!justify-end"
      actions={<div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center"><ActionButton variant="outline" onClick={() => router.push("/tenant/tenant-select")} className="justify-center"><ArrowLeft size={16}/>Kembali</ActionButton><ActionButton disabled={!selected || loading || busy} loading={busy} onClick={continueToStore} className="justify-center">Lanjut<ArrowRight size={16}/></ActionButton></div>}
    />
  </OnboardingLayout>;
}
