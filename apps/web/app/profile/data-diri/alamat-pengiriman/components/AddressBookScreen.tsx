//=================================================================================
//apps\web\app\profile\data-diri\alamat-pengiriman\components\AddressBookScreen.tsx
//=================================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Plus, X, MapPin, Home, Star, UserRound, MapPinned, Truck, ArrowRight } from "lucide-react";

import MapPicker from "@/components/ui/common/MapPicker";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const fieldClass = "mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3.5 py-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--brand-primary)]";

type AddressItem = {
  id: string;
  label: string;
  recipient_name?: string;
  phone?: string;
  address_line: string;
  rt_rw?: string;
  village?: string;
  district?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  delivery_notes?: string;
  country?: string;
  provinsi_id?: string;
  kabupaten_id?: string;
  kecamatan_id?: string;
  desa_id?: string;
  latitude?: number;
  longitude?: number;
  is_primary: boolean;
};

type AddressForm = Omit<AddressItem, "id" | "latitude" | "longitude"> & { country: string };

const EMPTY_FORM: AddressForm = {
  label: "Rumah",
  recipient_name: "",
  phone: "",
  address_line: "",
  rt_rw: "",
  village: "",
  district: "",
  city: "",
  province: "",
  postal_code: "",
  delivery_notes: "",
  provinsi_id: "",
  kabupaten_id: "",
  kecamatan_id: "",
  desa_id: "",
  is_primary: false,
  country: "Indonesia",
};

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function AddressBookScreen({ identityFlow = false }: { identityFlow?: boolean }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [openForm, setOpenForm] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [identitySelectedId, setIdentitySelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM);
  const [profileAddress, setProfileAddress] = useState<AddressForm>(EMPTY_FORM);
  const [lat, setLat] = useState(-6.2);
  const [lng, setLng] = useState(106.8);
  const [locationSet, setLocationSet] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [resumePath, setResumePath] = useState("/tenant/open");

  // ================= LOAD =================
  const loadAddresses = async () => {
    const headers = authHeaders();
    const [res, profileRes] = await Promise.all([
      fetch("/api/user/addresses", { credentials: "include", headers }),
      fetch("/api/user/profile", { credentials: "include", headers }),
    ]);
    if (!res.ok) throw new Error("Daftar alamat gagal dimuat.");
    const [data, profile] = await Promise.all([
      res.json(),
      profileRes.ok ? profileRes.json() : Promise.resolve({}),
    ]);
    const savedAddresses: AddressItem[] = Array.isArray(data) ? data : data?.data ?? [];
    setAddresses(savedAddresses);
    setIdentitySelectedId((current) =>
      current && savedAddresses.some((address) => address.id === current)
        ? current
        : savedAddresses.find((address) => address.is_primary)?.id ?? savedAddresses[0]?.id ?? null,
    );
    const userProfile = profile?.profile ?? profile ?? {};
    const profileDefaults: AddressForm = {
      ...EMPTY_FORM,
      recipient_name: userProfile.full_name || userProfile.nama || "",
      phone: userProfile.phone || userProfile.no_hp || "",
      address_line: userProfile.address || userProfile.alamat_rumah || "",
      village: userProfile.desa_name || "",
      district: userProfile.kecamatan_name || "",
      city: userProfile.kabupaten_name || "",
      province: userProfile.provinsi_name || "",
      provinsi_id: userProfile.provinsi_id || "",
      kabupaten_id: userProfile.kabupaten_id || "",
      kecamatan_id: userProfile.kecamatan_id || "",
      desa_id: userProfile.desa_id || "",
      is_primary: savedAddresses.length === 0,
    };
    setProfileAddress(profileDefaults);
    setForm((current) => ({
      ...(savedAddresses.length === 0 ? profileDefaults : current),
      recipient_name: current.recipient_name || profileDefaults.recipient_name,
      phone: current.phone || profileDefaults.phone,
      is_primary: current.is_primary || savedAddresses.length === 0,
    }));

    if (["/checkout", "/buyer/checkout"].includes(new URLSearchParams(window.location.search).get("next") || "")) {
      const primaryAddress = savedAddresses.find((item) => item.is_primary) ?? savedAddresses[0];
      if (primaryAddress) {
        setSelectedId(primaryAddress.id);
        setForm({ ...EMPTY_FORM, ...primaryAddress, country: primaryAddress.country || "Indonesia" });
        setLat(Number(primaryAddress.latitude ?? -6.2));
        setLng(Number(primaryAddress.longitude ?? 106.8));
        setLocationSet(primaryAddress.latitude != null && primaryAddress.longitude != null);
      }
      setOpenForm(true);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedNext = params.get("next") || "";
    const safeNext = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/tenant/open";
    setResumePath(safeNext);
    if (["/checkout", "/buyer/checkout"].includes(requestedNext)) {
      setOpenForm(true);
    }
    loadAddresses();
  }, []);

  // ================= SELECT =================
  const selectAddress = (a: AddressItem) => {
    setSelectedId(a.id);
    setForm({ ...EMPTY_FORM, ...a, country: a.country || "Indonesia" });
    setLat(Number(a.latitude ?? -6.2));
    setLng(Number(a.longitude ?? 106.8));
    setLocationSet(a.latitude != null && a.longitude != null);
    setOpenForm(true);
  };

  const addAddress = () => {
    setSelectedId(null);
    setForm({
      ...profileAddress,
      recipient_name: profileAddress.recipient_name || "",
      phone: profileAddress.phone || "",
      is_primary: addresses.length === 0,
    });
    setLat(-6.2);
    setLng(106.8);
    setLocationSet(false);
    setSaveError("");
    setOpenForm(true);
  };

  const backToBiodata = () => {
    router.push(`/profile/data-diri/biodata-pribadi?next=${encodeURIComponent(resumePath)}`);
  };

  const continueIdentityFlow = async () => {
    const selected = addresses.find((address) => address.id === identitySelectedId);
    if (!selected || !isIdentityAddressComplete(selected)) {
      setSaveError("Lengkapi nama penerima, nomor HP, alamat, wilayah, kode pos, dan titik lokasi pada alamat utama.");
      return;
    }
    setLoading(true);
    setSaveError("");
    try {
      if (!selected.is_primary) {
        const response = await fetch(`/api/user/addresses/${selected.id}/set-primary`, {
          method: "PUT",
          credentials: "include",
          headers: authHeaders(),
        });
        if (!response.ok) throw new Error("Alamat utama gagal diperbarui.");
      }
      router.push(`/profile/data-diri/selesai?next=${encodeURIComponent(resumePath)}`);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Alamat utama gagal diperbarui.");
    } finally {
      setLoading(false);
    }
  };

  // ================= REVERSE GEO =================
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setGeoLoading(true);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      if (data?.display_name) {
        setForm((current) => ({
          ...current,
          address_line: current.address_line.trim() ? current.address_line : data.display_name,
        }));
      }
    } finally {
      setGeoLoading(false);
    }
  };

  // ================= SAVE =================
  const saveAddress = async () => {
    if ((form.recipient_name || "").trim().length < 2) {
      setSaveError("Nama penerima minimal 2 karakter.");
      return;
    }
    if ((form.phone || "").trim().length < 6) {
      setSaveError("Nomor HP penerima minimal 6 karakter.");
      return;
    }
    if (form.address_line.trim().length < 8) {
      setSaveError("Alamat jalan/nomor rumah minimal 8 karakter.");
      return;
    }
    if (!form.provinsi_id || !form.kabupaten_id || !form.kecamatan_id || !form.desa_id) {
      setSaveError("Pilih provinsi, kabupaten/kota, kecamatan, dan desa/kelurahan.");
      return;
    }
    if (identityFlow && !isAddressFormComplete()) {
      setSaveError("Lengkapi kode pos 5 digit dan pilih titik lokasi pada peta sebelum menyimpan.");
      return;
    }
    setLoading(true);
    setSaveError("");
    try {
      const response = await fetch(
        selectedId
          ? `/api/user/addresses/${selectedId}`
          : "/api/user/addresses",
        {
          method: selectedId ? "PUT" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({
            label: form.label,
            recipient_name: form.recipient_name,
            phone: form.phone,
            address_line: form.address_line,
            city: form.city,
            province: form.province,
            postal_code: form.postal_code,
            rt_rw: form.rt_rw,
            village: form.village,
            district: form.district,
            delivery_notes: form.delivery_notes,
            provinsi_id: form.provinsi_id,
            kabupaten_id: form.kabupaten_id,
            kecamatan_id: form.kecamatan_id,
            desa_id: form.desa_id,
            country: form.country,
            latitude: locationSet ? lat : null,
            longitude: locationSet ? lng : null,
            is_primary: identityFlow
              ? selectedId
                ? form.is_primary
                : addresses.length === 0
              : form.is_primary,
          }),
        }
      );
      if (!response.ok) {
        const responseText = await response.text();
        let responseBody: any = null;

        try {
          responseBody = responseText ? JSON.parse(responseText) : null;
        } catch {
          responseBody = null;
        }

        const serverMessage = Array.isArray(responseBody?.message)
          ? responseBody.message.join(" ")
          : responseBody?.message || responseBody?.error || responseText;

        throw new Error(
          serverMessage
            ? `Alamat gagal disimpan: ${serverMessage}`
            : `Alamat gagal disimpan (HTTP ${response.status}). Coba lagi.`,
        );
      }

      await response.json().catch(() => null);
      if (identityFlow) {
        resetForm();
        await loadAddresses();
      } else {
        resetForm();
        const next = new URLSearchParams(window.location.search).get("next");
        if (next?.startsWith("/") && !next.startsWith("//")) router.push(next);
        else await loadAddresses();
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Alamat gagal disimpan.");
    } finally {
      setLoading(false);
    }
  };

  const deleteAddress = async (id: string) => {
    if (!confirm("Hapus alamat ini?")) return;
    await fetch(`/api/user/addresses/${id}`, {
      method: "DELETE",
      credentials: "include",
      headers: authHeaders(),
    });
    loadAddresses();
  };

  const resetForm = () => {
    setSelectedId(null);
    setForm({
      ...EMPTY_FORM,
      is_primary: addresses.length === 0,
    });
    setLat(-6.2);
    setLng(106.8);
    setLocationSet(false);
    setSaveError("");
    setOpenForm(false);
  };

  const isIdentityAddressComplete = (address: AddressItem) => Boolean(
    (address.recipient_name || "").trim().length >= 2 &&
    (address.phone || "").replace(/\D/g, "").length >= 6 &&
    address.address_line.trim().length >= 8 &&
    address.provinsi_id && address.kabupaten_id && address.kecamatan_id && address.desa_id &&
    /^\d{5}$/.test(address.postal_code || "") &&
    Number.isFinite(Number(address.latitude)) && address.latitude != null &&
    Number.isFinite(Number(address.longitude)) && address.longitude != null
  );
  const isAddressFormComplete = () => Boolean(
    (form.recipient_name || "").trim().length >= 2 &&
    (form.phone || "").replace(/\D/g, "").length >= 6 &&
    form.address_line.trim().length >= 8 &&
    form.provinsi_id && form.kabupaten_id && form.kecamatan_id && form.desa_id &&
    /^\d{5}$/.test(form.postal_code || "") && locationSet &&
    form.country.trim().length > 0
  );
  const identityAddressReady = Boolean(
    addresses.some((address) => address.id === identitySelectedId && isIdentityAddressComplete(address)),
  );
  const addressFormReady = !identityFlow || isAddressFormComplete();

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-start gap-3 px-1">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          {identityFlow ? <Truck size={19} /> : <MapPin size={19} />}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
            {identityFlow ? "STEP 3 · ALAMAT PENGIRIMAN" : "BUKU ALAMAT"}
          </p>
          <h2 className="mt-1 text-base font-bold text-[var(--fg)]">
            {identityFlow ? "Alamat Pengiriman" : "Alamat Pengiriman"}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
            {identityFlow
              ? "Isi atau perbarui alamat tujuan pengiriman. Alamat yang tersimpan akan dimuat otomatis."
              : "Alamat yang sama digunakan saat memilih tujuan pengiriman di marketplace."}
          </p>
        </div>
      </div>
      {/* ================= LIST ================= */}
      {(!identityFlow || !openForm) && <GlassCard className="p-5 space-y-6 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--fg)]">Ringkasan Alamat Pengiriman</h3>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Pilih alamat utama untuk pesanan Anda.</p>
          </div>
          <ActionButton variant="outline" onClick={addAddress}>
            <span className="inline-flex items-center gap-2"><Plus size={15} />Alamat Pengiriman</span>
          </ActionButton>
        </div>

        {addresses.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)]/50 px-4 py-8 text-center">
            <MapPin size={20} className="mx-auto mb-2 text-[var(--text-muted)]" />
            <p className="text-sm font-semibold text-[var(--fg)]">Belum ada alamat tersimpan</p>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Tambahkan alamat pengiriman untuk melanjutkan.</p>
          </div>
        )}

        <div className="space-y-3 pt-2" role={identityFlow ? "radiogroup" : undefined} aria-label={identityFlow ? "Pilih alamat utama" : undefined}>
        {addresses.map((a) => {
          const selected = identitySelectedId === a.id;
          const addressComplete = isIdentityAddressComplete(a);
          return (
            <div
              key={a.id}
              role={identityFlow ? "radio" : undefined}
              aria-checked={identityFlow ? selected : undefined}
              tabIndex={identityFlow ? 0 : undefined}
              onClick={() => identityFlow ? setIdentitySelectedId(a.id) : selectAddress(a)}
              onKeyDown={(event) => {
                if (identityFlow && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  setIdentitySelectedId(a.id);
                }
              }}
              className={`rounded-xl border p-4 transition cursor-pointer ${selected && identityFlow ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]/40 ring-1 ring-[var(--brand-primary)]/20" : "border-neutral-200 hover:border-emerald-400 dark:border-neutral-800"}`}
            >
              <div className="flex justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-medium text-[var(--fg)]">
                    {identityFlow && <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${selected ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white" : "border-[var(--border-soft)] text-transparent"}`}><Check size={12} /></span>}
                    <Home size={16} />
                    {a.label}
                    {a.is_primary && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 flex items-center gap-1">
                        <Star size={12} /> Utama
                      </span>
                    )}
                    {identityFlow && !addressComplete && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                        Perlu dilengkapi
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-soft)]">{[a.recipient_name, a.phone].filter(Boolean).join(" • ")}</p>
                  <div className="flex gap-2 text-sm text-[var(--text-soft)]"><MapPin size={14} className="mt-0.5 shrink-0" /><span>{[a.address_line, a.rt_rw, a.village, a.district, a.city, a.province, a.postal_code].filter(Boolean).join(", ")}</span></div>
                </div>

                <div className="flex shrink-0 items-start gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectAddress(a);
                    }}
                    className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    {identityFlow && !addressComplete ? "Lengkapi Data" : "Ubah Data"}
                  </button>
                  {identityFlow ? <button
                    onClick={(e) => { e.stopPropagation(); setIdentitySelectedId(a.id); }}
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${selected ? "text-emerald-700 dark:text-emerald-300" : "text-[var(--brand-primary)] hover:underline"}`}
                  >
                    {selected ? <><Check size={12} />Dipilih</> : "Jadikan utama"}
                  </button> : <button
                    onClick={(e) => { e.stopPropagation(); deleteAddress(a.id); }}
                    className="text-xs text-red-600 hover:underline"
                  >Hapus</button>}
                </div>
              </div>
            </div>
          );
        })}
        </div>

        {!identityFlow && !openForm && (
          <div className="flex justify-center pt-4">
            <button
              onClick={addAddress}
              className="flex items-center gap-2 px-6 py-2 rounded-full border text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              <Plus size={16} />
              Tambah Alamat Baru
            </button>
          </div>
        )}
      </GlassCard>}

      {identityFlow && !openForm && saveError && (
        <p role="alert" className="rounded-xl border border-rose-500/15 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">{saveError}</p>
      )}

      {/* ================= FORM ================= */}
      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">
              {identityFlow ? "Data Alamat Pengiriman" : selectedId ? "Edit Alamat" : "Tambah Alamat Baru"}
            </h3>
            {!identityFlow && <button onClick={resetForm} className="opacity-60 hover:opacity-100"><X size={18} /></button>}
          </div>

          {!selectedId && (profileAddress.address_line || profileAddress.provinsi_id) && (
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-sm text-[var(--text-soft)]">
              Data awal diambil dari biodata Anda. Periksa alamat dan lengkapi bagian yang masih kosong; titik peta boleh ditambahkan untuk membantu kurir.
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-[var(--fg)]">Label alamat

<SearchableSelect
  placeholder="Pilih label alamat"
  searchPlaceholder="Cari label alamat..."
  emptyMessage="Label alamat tidak ditemukan"
  options={[
    { value: "Rumah", label: "Rumah" },
    { value: "Kantor", label: "Kantor" },
    { value: "Toko", label: "Toko" },
    { value: "Lainnya", label: "Lainnya" },
  ]}
  value={form.label}
  onChange={(value) =>
    setForm((current) => ({
      ...current,
      label: value,
    }))
  }
/>

            </label>
<CheckboxFilterItem
  label="Jadikan alamat utama"
  checked={Boolean(form.is_primary)}
  onChange={(checked) =>
    setForm({ ...form, is_primary: checked })
  }
  size="md"
  variant="default"
  fullWidth
/>
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-soft)] p-4">
            <h4 className="flex items-center gap-2 font-semibold text-[var(--fg)]"><UserRound size={17} /> Penerima</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-[var(--text-soft)]">Nama penerima <span className="text-rose-500">*</span><input value={form.recipient_name || ""} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })} className={fieldClass} autoComplete="name" /></label>
              <label className="text-sm text-[var(--text-soft)]">Nomor HP penerima <span className="text-rose-500">*</span><input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={fieldClass} inputMode="tel" autoComplete="tel" /></label>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-soft)] p-4">
            <h4 className="flex items-center gap-2 font-semibold text-[var(--fg)]"><MapPin size={17} /> Alamat detail</h4>
            <label className="block text-sm text-[var(--text-soft)]">Jalan, nomor rumah/gedung, blok, atau patokan <span className="text-rose-500">*</span><textarea value={form.address_line} onChange={(e) => setForm({ ...form, address_line: e.target.value })} rows={3} placeholder="Contoh: Jl. Merdeka No. 10, rumah pagar putih dekat sekolah" className={fieldClass} autoComplete="street-address" /></label>
            <label className="block max-w-xs text-sm text-[var(--text-soft)]">RT/RW (opsional)<input value={form.rt_rw || ""} onChange={(e) => setForm({ ...form, rt_rw: e.target.value })} placeholder="001/002" className={fieldClass} /></label>

<div className="grid gap-4 sm:grid-cols-2">
  <SearchableSelect
    label="Provinsi"
    required={identityFlow}
    placeholder="Pilih provinsi"
    searchPlaceholder="Cari provinsi..."
    emptyMessage="Provinsi tidak ditemukan"
    fetchUrl={`${API}/wilayah/provinsi`}
    valueKey="id"
    labelKey="name"
    value={form.provinsi_id || ""}
    onChange={(value, item) =>
      setForm((current) => ({
        ...current,
        provinsi_id: value || "",
        province: item?.name || "",
        kabupaten_id: "",
        city: "",
        kecamatan_id: "",
        district: "",
        desa_id: "",
        village: "",
      }))
    }
  />

  <SearchableSelect
    label="Kabupaten/Kota"
    required={identityFlow}
    placeholder="Pilih kabupaten/kota"
    searchPlaceholder="Cari kabupaten/kota..."
    emptyMessage="Kabupaten/kota tidak ditemukan"
    disabled={!form.provinsi_id}
    fetchUrl={
      form.provinsi_id
        ? `${API}/wilayah/kabupaten?provinsi_id=${form.provinsi_id}`
        : undefined
    }
    valueKey="id"
    labelKey="name"
    value={form.kabupaten_id || ""}
    onChange={(value, item) =>
      setForm((current) => ({
        ...current,
        kabupaten_id: value || "",
        city: item?.name || "",
        kecamatan_id: "",
        district: "",
        desa_id: "",
        village: "",
      }))
    }
  />

  <SearchableSelect
    label="Kecamatan"
    required={identityFlow}
    placeholder="Pilih kecamatan"
    searchPlaceholder="Cari kecamatan..."
    emptyMessage="Kecamatan tidak ditemukan"
    disabled={!form.kabupaten_id}
    fetchUrl={
      form.kabupaten_id
        ? `${API}/wilayah/kecamatan?kabupaten_id=${form.kabupaten_id}`
        : undefined
    }
    valueKey="id"
    labelKey="name"
    value={form.kecamatan_id || ""}
    onChange={(value, item) =>
      setForm((current) => ({
        ...current,
        kecamatan_id: value || "",
        district: item?.name || "",
        desa_id: "",
        village: "",
      }))
    }
  />

  <SearchableSelect
    label="Desa/Kelurahan"
    required={identityFlow}
    placeholder="Pilih desa/kelurahan"
    searchPlaceholder="Cari desa/kelurahan..."
    emptyMessage="Desa/kelurahan tidak ditemukan"
    disabled={!form.kecamatan_id}
    fetchUrl={
      form.kecamatan_id
        ? `${API}/wilayah/desa?kecamatan_id=${form.kecamatan_id}`
        : undefined
    }
    valueKey="id"
    labelKey="name"
    value={form.desa_id || ""}
    onChange={(value, item) =>
      setForm((current) => ({
        ...current,
        desa_id: value || "",
        village: item?.name || "",
      }))
    }
  />
</div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-[var(--text-soft)]">Kode pos {identityFlow && <span className="text-rose-500">*</span>}<input value={form.postal_code || ""} onChange={(e) => setForm({ ...form, postal_code: e.target.value.replace(/\D/g, "").slice(0, 5) })} className={fieldClass} inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="5 digit" /></label>
              <label className="text-sm text-[var(--text-soft)]">Negara<input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={fieldClass} autoComplete="country-name" /></label>
            </div>
          </div>

          <label className="block text-sm text-[var(--text-soft)]"><span className="flex items-center gap-2 font-semibold text-[var(--fg)]"><Truck size={17} /> Catatan untuk kurir (opsional)</span><textarea value={form.delivery_notes || ""} onChange={(e) => setForm({ ...form, delivery_notes: e.target.value })} rows={2} placeholder="Contoh: telepon saat tiba, titip ke satpam" className={fieldClass} /></label>

          {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div><h4 className="flex items-center gap-2 font-semibold text-[var(--fg)]"><MapPinned size={17} /> Titik lokasi di peta {identityFlow && <span className="text-rose-500">*</span>}</h4><p className="mt-1 text-xs text-[var(--text-soft)]">{identityFlow ? "Pilih titik alamat utama agar lokasi pengiriman tidak kosong." : "Opsional, membantu kurir menemukan alamat dengan tepat."}</p></div>
              {geoLoading && <span className="text-xs text-[var(--text-soft)]">Mencari alamat…</span>}
            </div>
            {locationSet && <p className="text-xs text-[var(--text-soft)]">Koordinat: {lat.toFixed(6)}, {lng.toFixed(6)}</p>}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)]">
            <MapPicker
              lat={lat}
              lng={lng}
              onChange={(lat, lng) => {
                setLat(lat);
                setLng(lng);
                setLocationSet(true);
                reverseGeocode(lat, lng);
              }}
            />
          </div>
          </div>

        </GlassCard>
      )}

      {openForm && (
        <StickyActionCard
          icon={<MapPin size={17} />}
          title={selectedId ? "Ubah Alamat Pengiriman" : "Alamat Pengiriman Baru"}
          description="Simpan perubahan alamat atau batalkan untuk kembali ke daftar."
          className="w-full"
          actionsClassName="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto"
          actions={<>
            <ActionButton variant="outline" onClick={resetForm}><span className="inline-flex items-center gap-2"><ArrowLeft size={15} />Batal</span></ActionButton>
            <ActionButton variant="primary" onClick={saveAddress} loading={loading} disabled={identityFlow && !addressFormReady}><span className="inline-flex items-center gap-2"><Check size={15} />Simpan Alamat</span></ActionButton>
          </>}
        />
      )}

      {identityFlow && !openForm && (
        <StickyActionCard
          icon={<Truck size={17} />}
          title="Step 3 · Alamat Pengiriman"
          description="Lanjutkan setelah alamat utama lengkap: penerima, wilayah, kode pos 5 digit, dan titik lokasi peta."
          className="w-full"
          actionsClassName="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto"
          actions={<>
            <ActionButton variant="outline" disabled={loading} onClick={backToBiodata}><span className="inline-flex items-center gap-2"><ArrowLeft size={15} />Kembali</span></ActionButton>
            <ActionButton variant="primary" loading={loading} disabled={!identityAddressReady} onClick={() => void continueIdentityFlow()}><span className="inline-flex items-center gap-2">Lanjutkan<ArrowRight size={15} /></span></ActionButton>
          </>}
        />
      )}
    </div>
  );
}
