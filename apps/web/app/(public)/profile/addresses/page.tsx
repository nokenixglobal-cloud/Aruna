//=================================================
// D:\aruna\apps\web\app\profile\addresses\page.tsx
//=================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X, MapPin, Home, Star } from "lucide-react";

import Link from "next/link";
import MapPicker from "@/components/ui/common/MapPicker";
import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

type AddressItem = {
  id: string;
  label: string;
  address_line: string;
  latitude?: number;
  longitude?: number;
  is_primary: boolean;
};

export default function AddressesPage() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [openForm, setOpenForm] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addressLine, setAddressLine] = useState("");
  const [lat, setLat] = useState(-6.2);
  const [lng, setLng] = useState(106.8);

  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  // ================= LOAD =================
  const loadAddresses = async () => {
    const res = await fetch("/api/user/addresses", { credentials: "include" });
    const data = await res.json();
    setAddresses(data || []);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  // ================= SELECT =================
  const selectAddress = (a: AddressItem) => {
    setSelectedId(a.id);
    setAddressLine(a.address_line);
    setLat(a.latitude || lat);
    setLng(a.longitude || lng);
    setOpenForm(true);
  };

  // ================= REVERSE GEO =================
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setGeoLoading(true);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      if (data?.display_name) setAddressLine(data.display_name);
    } finally {
      setGeoLoading(false);
    }
  };

  // ================= SAVE =================
  const saveAddress = async () => {
    if (!addressLine) return alert("Alamat tidak boleh kosong");
    setLoading(true);

    await fetch(
      selectedId
        ? `/api/user/addresses/${selectedId}`
        : "/api/user/addresses",
      {
        method: selectedId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: "Alamat",
          address_line: addressLine,
          latitude: lat,
          longitude: lng,
        }),
      }
    );

    setLoading(false);
    resetForm();
    loadAddresses();
  };

  const deleteAddress = async (id: string) => {
    if (!confirm("Hapus alamat ini?")) return;
    await fetch(`/api/user/addresses/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    loadAddresses();
  };

  const resetForm = () => {
    setSelectedId(null);
    setAddressLine("");
    setLat(-6.2);
    setLng(106.8);
    setOpenForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="-mt-4 flex items-center justify-between">
        <PageHeader
          title="Alamat Pengiriman"
          subtitle="Kelola alamat yang digunakan untuk transaksi marketplace"
          className="!mb-0"
        />
        <QuickAction
          icon={ArrowLeft}
          label="Kembali"
          onClick={() => router.push("/profile/alamat-pembayaran")}
        />
      </div>

      {/* ================= LIST ================= */}
      <GlassCard className="p-6 space-y-4">
        {addresses.length === 0 && (
          <div className="text-center text-sm opacity-50 py-8">
            Belum ada alamat tersimpan
          </div>
        )}

        {addresses.map((a) => (
          <div
            key={a.id}
            onClick={() => selectAddress(a)}
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 cursor-pointer hover:border-emerald-400 transition"
          >
            <div className="flex justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-medium">
                  <Home size={16} />
                  {a.label}
                  {a.is_primary && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 flex items-center gap-1">
                      <Star size={12} /> Utama
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 flex gap-2">
                  <MapPin size={14} /> {a.address_line}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAddress(a.id);
                }}
                className="text-xs text-red-600 hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}

        {!openForm && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setOpenForm(true)}
              className="flex items-center gap-2 px-6 py-2 rounded-full border text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              <Plus size={16} />
              Tambah Alamat Baru
            </button>
          </div>
        )}
      </GlassCard>

      {/* ================= FORM ================= */}
      {openForm && (
        <GlassCard className="p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">
              {selectedId ? "Edit Alamat" : "Tambah Alamat Baru"}
            </h3>
            <button onClick={resetForm} className="opacity-60 hover:opacity-100">
              <X size={18} />
            </button>
          </div>

          <textarea
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            rows={3}
            placeholder="Klik peta atau tulis alamat lengkap"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          {geoLoading && (
            <p className="text-xs opacity-50">Mengambil alamat…</p>
          )}

          <div className="rounded-lg overflow-hidden border">
            <MapPicker
              lat={lat}
              lng={lng}
              onChange={(lat, lng) => {
                setLat(lat);
                setLng(lng);
                reverseGeocode(lat, lng);
              }}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <ActionButton variant="outline" onClick={resetForm}>
              Batal
            </ActionButton>
            <ActionButton variant="primary" onClick={saveAddress} loading={loading}>
              Simpan Alamat
            </ActionButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
