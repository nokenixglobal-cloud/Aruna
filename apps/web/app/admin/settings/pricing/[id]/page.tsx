// =======================================================================
// EDIT PRICING — FINAL STABLE VERSION (GET BY ID ONLY)
// =======================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminGuard from "../../../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";

import { Wallet, Percent, ArrowLeft, Save } from "lucide-react";

/* ======================= UTIL ======================= */
const formatRupiah = (value: number | string) => {
  const num = Number(String(value).replace(/\D/g, ""));
  if (!num) return "0";
  return num.toLocaleString("id-ID");
};

const parseRupiah = (value: string) => {
  return Number(value.replace(/\D/g, ""));
};
/* =================================================== */

export default function EditPricingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [bidangKode, setBidangKode] = useState("");

  const [price, setPrice] = useState(0);
  const [discountRp, setDiscountRp] = useState(0);
  const [discountPct, setDiscountPct] = useState(0);

  /* ================= LOAD (GET BY ID) ================= */
  useEffect(() => {
    if (!id) return;

    const load = async () => {
      setLoading(true);

      const res = await fetch(
        `${API}/system/settings/pricing/bidang/${id}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) {
        alert("Data tidak ditemukan");
        router.push("/admin/settings/pricing");
        return;
      }

      const data = await res.json();

      setBidangKode(data.bidang_usaha_kode);
      setPrice(data.price);
      setDiscountRp(data.discount_rp || 0);
      setDiscountPct(data.discount_pct || 0);

      setLoading(false);
    };

    load();
  }, [id, API, router]);

  /* ================= DISCOUNT SYNC ================= */
  const handleDiscountRpChange = (raw: string) => {
    const val = parseRupiah(raw);
    setDiscountRp(val);
    if (price > 0) {
      setDiscountPct(Number(((val / price) * 100).toFixed(2)));
    }
  };

  const handleDiscountPctChange = (raw: string) => {
    const val = Number(raw);
    if (isNaN(val)) return;
    setDiscountPct(val);
    setDiscountRp(Math.round((price * val) / 100));
  };

  const finalPrice = useMemo(
    () => Math.max(price - discountRp, 0),
    [price, discountRp]
  );

  /* ================= SAVE ================= */
  const save = async () => {
    if (!price) return;

    setSaving(true);

    await fetch(
      `${API}/system/settings/pricing/bidang/${id}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price,
          discount_rp: discountRp,
          discount_pct: discountPct,
          final_price: finalPrice,
        }),
      }
    );

    setSaving(false);
    router.push("/admin/settings/pricing");
  };

  if (loading) return null;

  /* ================= UI ================= */
  return (
    <AdminGuard>
      <div className="w-full px-4 pb-28 space-y-8">
        <PageHeader
          title="Edit Harga Bidang Usaha"
          subtitle={`Kode: ${bidangKode}`}
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          }
        />

        {/* SUMMARY */}
        <div className="grid md:grid-cols-3 gap-4">
          <SummaryCard
            title="Harga Awal"
            value={`Rp ${price.toLocaleString("id-ID")}`}
            icon={Wallet}
            accent="cyan"
          />

          <SummaryCard
            title="Diskon"
            value={`Rp ${discountRp.toLocaleString("id-ID")}`}
            icon={Percent}
            accent="amber"
          />

          <SummaryCard
            title="Harga Final"
            value={`Rp ${finalPrice.toLocaleString("id-ID")}`}
            icon={Wallet}
            accent="emerald"
          />
        </div>

        {/* FORM */}
        <GlassCard className="grid md:grid-cols-3 gap-6">
          <TextInput
            label="Harga (Rp)"
            value={formatRupiah(price)}
            onChange={(v) => setPrice(parseRupiah(v))}
          />

          <TextInput
            label="Diskon (Rp)"
            value={formatRupiah(discountRp)}
            onChange={handleDiscountRpChange}
          />

          <TextInput
            label="Diskon (%)"
            value={discountPct}
            onChange={handleDiscountPctChange}
          />

          <TextInput
            label="Harga Akhir"
            value={formatRupiah(finalPrice)}
            readOnly
          />
        </GlassCard>

        {/* ACTION */}
        <div className="flex justify-end gap-2">
          <ActionButton
            variant="outline"
            onClick={() => router.back()}
          >
            Batal
          </ActionButton>
          <ActionButton
            icon={Save}
            onClick={save}
            disabled={saving}
          >
            Simpan Perubahan
          </ActionButton>
        </div>
      </div>
    </AdminGuard>
  );
}
