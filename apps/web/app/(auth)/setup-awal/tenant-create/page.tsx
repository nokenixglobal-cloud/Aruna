//============================================================
// D:\aruna\apps\web\app\(public)\user\tenant-create\page.tsx
//============================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

interface BidangUsaha {
  kode: string;
  nama: string;
}

export default function TenantCreatePage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description] = useState("");

  const [bidangUsahaList, setBidangUsahaList] = useState<BidangUsaha[]>([]);
  const [selectedKode, setSelectedKode] = useState("");
  const [confirmedBidang, setConfirmedBidang] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingBidang, setLoadingBidang] = useState(true);

  const selectedBidang = bidangUsahaList.find(
    (b) => b.kode === selectedKode
  );

  const isValid =
    name.trim() &&
    slug.trim() &&
    selectedKode &&
    confirmedBidang;

  useEffect(() => {
    const loadBidangUsaha = async () => {
      try {
        const res = await fetch("/api/operations/bidang-usaha", {
          credentials: "include",
          cache: "no-store",
        });
        const json = await res.json();
        setBidangUsahaList(Array.isArray(json) ? json : []);
      } finally {
        setLoadingBidang(false);
      }
    };
    loadBidangUsaha();
  }, []);

  const handleSubmit = async () => {
    if (!isValid || loading) return;
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/tenant`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          bidang_usaha_kode: selectedKode,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.message || "Gagal membuat toko");
        return;
      }

      const data = await res.json();
      router.replace("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="w-full max-w-md mx-auto p-8 rounded-3xl shadow-2xl min-h-[600px] flex flex-col">
      <div className="absolute top-6 left-6">
        <button
          onClick={() => router.back()}
          className="
            flex items-center gap-2
            text-sm font-medium
            text-[var(--fg-muted)]
            hover:text-[var(--brand-primary)]
          "
        >
          ← Kembali
        </button>
      </div>

      <PageHeader
        title="Buka Toko Baru"
        subtitle="Lengkapi informasi dasar untuk memulai usaha Anda"
        centered
        className="mb-8"
      />

      {/* FORM */}
      <div className="flex-1 space-y-3">

        <div>
          <label className="font-semibold">Nama Toko</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Noken Papua Store"
            className="w-full mt-1 px-4 py-3 rounded-xl border outline-none"
          />
        </div>

        <div>
          <label className="font-semibold">Slug Toko</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="noken-papua"
            className="w-full mt-1 px-4 py-3 rounded-xl border outline-none"
          />
        </div>

        <SelectDropdown
          label="Bidang Usaha"
          options={bidangUsahaList.map((b) => ({
            label: b.nama,
            value: b.kode,
          }))}
          value={selectedKode}
          onChange={(v) => {
            if (typeof v === "string") {
              setSelectedKode(v);
              setConfirmedBidang(false);
            }
          }}
          disabled={loadingBidang}
        />

        {/* INFO / CONFIRMATION CARD */}
        <div
          className="
            mb-6 p-4 rounded-2xl
            bg-[var(--brand-primary-soft)]
            border border-[var(--brand-primary)]
            text-sm
          "
        >
          {!selectedBidang ? (
            <>
              💡 <strong>Catatan:</strong> Setiap toko wajib memiliki
              bidang usaha untuk klasifikasi produk.
            </>
          ) : (
            <div className="space-y-2">
              <div className="font-semibold">
                Bidang Usaha Terpilih:
              </div>
              <div className="text-base">
                {selectedBidang.nama}
              </div>

              <CheckboxFilterItem
                label="Pilihan bidang usaha sudah sesuai"
                checked={confirmedBidang}
                onChange={setConfirmedBidang}
              />
            </div>
          )}
        </div>

      </div>

      {/* ACTION */}
      <div className="pt-8">
        <ActionButton
          className="w-full"
          loading={loading}
          disabled={!isValid}
          onClick={handleSubmit}
        >
          Buat Toko
        </ActionButton>
      </div>

    </GlassCard>
  );
}
