"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, LoaderCircle, MapPin, Plus, Truck } from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import { apiFetch } from "@/lib/fetcher";

type ShippingRate = {
  courier_code?: string;
  courier_name?: string;
  courier_service_code?: string;
  courier_service_name?: string;
  price?: number;
  duration?: string;
  description?: string;
};

type UserShippingAddress = {
  id: string;
  label?: string | null;
  recipient_name?: string | null;
  phone?: string | null;
  address_line?: string | null;
  rt_rw?: string | null;
  village?: string | null;
  district?: string | null;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  is_primary?: boolean;
  is_active?: boolean;
};

type Props = {
  productId: string;
  variantId?: string | null;
  quantity?: number;
  weightKg?: number | string | null;
  isAssembled?: boolean;
};

function courierLogo(rate: ShippingRate): string | null {
  const courier = String(rate.courier_code || "").toLowerCase();
  const service = String(rate.courier_service_code || "").toLowerCase();

  if (courier === "jne" && service === "jtr") {
    return "/couriers/JNE · JNE Trucking.png";
  }
  if (courier === "jne") return "/couriers/JNE.png";
  if (courier === "jnt" || courier === "jntcargo") {
    return "/couriers/J&T.png";
  }
  return null;
}

export default function ShippingEstimator({
  productId,
  variantId,
  quantity = 1,
  isAssembled = false,
}: Props) {
  const [addresses, setAddresses] = useState<UserShippingAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const requestId = useRef(0);

  const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
  const postalCode = addresses.find(
    (address) => address.id === selectedAddressId,
  )?.postal_code?.replace(/\D/g, "").slice(0, 5) ?? "";
  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId,
  ) ?? null;

  const sortedRates = useMemo(
    () => [...rates].sort((a, b) => Number(a.price ?? Infinity) - Number(b.price ?? Infinity)),
    [rates],
  );
  const cheapestRate = sortedRates[0] ?? null;

  useEffect(() => {
    let cancelled = false;

    const loadAddresses = async () => {
      setAddressesLoading(true);
      try {
        const token =
          localStorage.getItem("access_token") ||
          localStorage.getItem("user_token");
        const response = await fetch("/api/user/addresses", {
          method: "GET",
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: "no-store",
        });
        if (!response.ok) return;

        const data = await response.json().catch(() => []);
        const list: UserShippingAddress[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        const usableAddresses = list.filter(
          (address) =>
            address.is_active !== false &&
            /^\d{5}$/.test(String(address.postal_code ?? "").trim()),
        );

        if (cancelled) return;
        setAddresses(usableAddresses);
        const defaultAddress =
          usableAddresses.find((address) => address.is_primary) ??
          usableAddresses[0] ??
          null;
        setSelectedAddressId(defaultAddress?.id ?? "");
      } catch {
        // Pengunjung tanpa alamat tersimpan akan diarahkan menambahkan alamat.
      } finally {
        if (!cancelled) setAddressesLoading(false);
      }
    };

    void loadAddresses();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadRates = useCallback(async () => {
    const currentRequest = ++requestId.current;
    if (!selectedAddress || !/^\d{5}$/.test(postalCode) || isAssembled) {
      setRates([]);
      setLoading(false);
      setMessage(
        isAssembled
          ? "Ongkir produk rakitan dikonfirmasi penjual."
          : "Belum ada tarif untuk alamat ini.",
      );
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const response = await apiFetch(
        `/products/public/${encodeURIComponent(productId)}/shipping-rates`,
        {
          method: "POST",
          body: JSON.stringify({
            postal_code: postalCode,
            variant_id: variantId || undefined,
            quantity: safeQuantity,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || "Tarif pengiriman gagal dimuat.");
      }

      if (currentRequest !== requestId.current) return;
      const nextRates: ShippingRate[] = Array.isArray(data?.rates)
        ? data.rates
        : [];
      setRates(nextRates);
      setMessage(
        data?.message ||
          (nextRates.length
            ? "Tarif dari layanan kurir yang tersedia."
            : "Belum ada layanan kurir untuk alamat ini."),
      );
    } catch (error) {
      if (currentRequest !== requestId.current) return;
      setRates([]);
      setMessage(
        error instanceof Error
          ? error.message
          : "Tarif pengiriman gagal dimuat.",
      );
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [isAssembled, postalCode, productId, safeQuantity, selectedAddress, variantId]);

  useEffect(() => {
    if (addressesLoading || isAssembled) return;
    if (!selectedAddress) {
      setRates([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = window.setTimeout(() => void loadRates(), 250);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [addressesLoading, isAssembled, loadRates, selectedAddress]);

  useEffect(() => {
    setRates([]);
    setMessage("");
  }, [productId, variantId, quantity, selectedAddressId]);

  const handleAddressChange = (addressId: string) => {
    setSelectedAddressId(addressId);
    setRates([]);
    setMessage("");
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm">
      <button
        type="button"
        onClick={() => setDetailsOpen((open) => !open)}
        aria-expanded={detailsOpen}
        className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-[var(--surface-soft)]"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          {loading ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Truck size={19} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-[var(--text-soft)]">
            Ongkos kirim termurah
          </span>
          <span className="mt-0.5 block truncate text-sm font-semibold text-[var(--fg)]">
            {addressesLoading
              ? "Mencari tarif..."
              : isAssembled
                ? "Dikonfirmasi penjual"
                : cheapestRate
                  ? `${cheapestRate.courier_name || cheapestRate.courier_code} · ${cheapestRate.courier_service_name || cheapestRate.courier_service_code}`
                  : addresses.length === 0
                    ? "Tambahkan alamat pengiriman"
                    : loading
                      ? "Mencari tarif..."
                      : "Tarif belum tersedia"}
          </span>
        </span>
        <strong className="shrink-0 text-sm font-bold text-[var(--brand-primary)]">
          {cheapestRate
            ? `Rp ${Number(cheapestRate.price || 0).toLocaleString("id-ID")}`
            : isAssembled
              ? "—"
              : "Lihat"}
        </strong>
        <ChevronDown
          size={17}
          className={`shrink-0 text-[var(--text-soft)] transition-transform ${detailsOpen ? "rotate-180" : ""}`}
        />
      </button>

      {detailsOpen && (
        <div className="space-y-4 border-t border-[var(--border-soft)] px-4 py-4">
          {addressesLoading ? (
            <p className="text-sm text-[var(--text-soft)]">Memuat alamat...</p>
          ) : addresses.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--text-soft)]">
                Tambahkan alamat pengiriman dengan kode pos untuk melihat ongkir.
              </p>
              <Link
                href="/profile/data-diri/alamat-pengiriman?mode=manage"
                className="shrink-0 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
              >
                Tambah alamat
              </Link>
            </div>
          ) : (
            <>
              {addresses.length > 0 && (
                <>
                <SearchableSelect
                  label="Alamat pengiriman"
                  placeholder="Pilih alamat pengiriman"
                  searchPlaceholder="Cari alamat, penerima, atau kota..."
                  emptyMessage="Alamat tidak ditemukan"
                  icon={<MapPin size={16} />}
                  value={selectedAddressId}
                  options={addresses.map((address) => ({
                    value: address.id,
                    label: `${address.label || "Alamat"}${address.is_primary ? " (Utama)" : ""}${address.city ? ` · ${address.city}` : ""}`,
                  }))}
                  onChange={handleAddressChange}
                />
                <div className="-mt-2 flex justify-end">
                  <Link
                    href="/profile/data-diri/alamat-pengiriman?mode=manage"
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-primary-soft)]"
                  >
                    <Plus size={14} />
                    Tambah alamat baru
                  </Link>
                </div>
                </>
              )}

              {selectedAddress && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--fg)]">
                      {selectedAddress.label || "Alamat pengiriman"}
                      {selectedAddress.is_primary ? " · Utama" : ""}
                    </p>
                    <p className="mt-1 leading-5 text-[var(--text-soft)]">
                      {[
                        selectedAddress.recipient_name,
                        selectedAddress.phone,
                        selectedAddress.address_line,
                        selectedAddress.rt_rw ? `RT/RW ${selectedAddress.rt_rw}` : null,
                        selectedAddress.village,
                        selectedAddress.district,
                        selectedAddress.city,
                        selectedAddress.province,
                        selectedAddress.postal_code,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
              )}

              {isAssembled ? (
                <p className="text-sm text-[var(--text-soft)]">
                  Ongkir produk rakitan dikonfirmasi penjual setelah spesifikasi paket diketahui.
                </p>
              ) : loading ? (
                <p className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
                  <LoaderCircle size={15} className="animate-spin" />
                  Mencari tarif kurir...
                </p>
              ) : sortedRates.length > 0 ? (
                <div className="rounded-2xl border border-[var(--brand-primary)]/15 bg-[var(--surface-soft)]/35 px-3.5 shadow-sm">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-soft)] py-3">
                    <h4 className="text-sm font-semibold text-[var(--fg)]">
                      Pilihan layanan pengiriman
                    </h4>
                    <span className="shrink-0 rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--text-soft)]">
                      {sortedRates.length} layanan
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--border-soft)]">
                    {sortedRates.map((rate, index) => {
                    const logo = courierLogo(rate);
                    return (
                      <div
                        key={`${rate.courier_code}-${rate.courier_service_code}-${index}`}
                        className="flex items-center justify-between gap-3 py-3 first:pt-3 last:pb-0"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          {logo ? (
                            <Image
                              src={logo}
                              alt={`${rate.courier_name || rate.courier_code || "Kurir"} logo`}
                              width={40}
                              height={30}
                              className="h-8 w-10 shrink-0 object-contain"
                            />
                          ) : (
                            <Truck size={17} className="shrink-0 text-[var(--text-soft)]" />
                          )}
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-[var(--fg)]">
                              {rate.courier_name || rate.courier_code} · {rate.courier_service_name || rate.courier_service_code}
                            </span>
                            <span className="mt-0.5 block text-xs text-[var(--text-soft)]">
                              {rate.duration || rate.description || "Estimasi mengikuti provider"}
                            </span>
                          </span>
                        </span>
                        <strong className="shrink-0 text-sm font-semibold text-[var(--fg)]">
                          Rp {Number(rate.price || 0).toLocaleString("id-ID")}
                        </strong>
                      </div>
                    );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[var(--text-soft)]">
                  {message || "Belum ada layanan kurir untuk alamat ini."}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
