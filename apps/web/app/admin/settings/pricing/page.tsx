//======================================================
// D:\aruna\apps\web\app\admin\settings\pricing\page.tsx
// FINAL FIXED VERSION — STABLE & CLEAN
//======================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TextInput from "@/components/ui/forms/TextInput";
import EmptyState from "@/components/ui/common/EmptyState";

import { DollarSign, Pencil, Trash2, Wallet, Layers } from "lucide-react";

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

/* ======================= TYPES ====================== */
interface BidangUsaha {
  kode: string;
  nama: string;
}

interface BidangPricing {
  id: string; // UUID
  bidang_usaha_kode: string;
  price: number;
  discount_rp?: number;
  discount_pct?: number;
  final_price?: number;
  is_active?: boolean;
}
/* =================================================== */

export default function PricingByBidangPage() {
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  const [loading, setLoading] = useState(true);

  const [list, setList] = useState<BidangPricing[]>([]);
  const [bidangUsahaList, setBidangUsahaList] = useState<BidangUsaha[]>([]);

  const [selectedKode, setSelectedKode] = useState("");
  const [price, setPrice] = useState(0);
  const [discountRp, setDiscountRp] = useState(0);
  const [discountPct, setDiscountPct] = useState(0);

  /* ==================== LOAD ==================== */
  const loadPricing = async () => {
    setLoading(true);
    const res = await fetch(`${API}/system/settings/pricing/bidang`, {
      credentials: "include",
      cache: "no-store",
    });
    const json = await res.json();
    setList(Array.isArray(json) ? json : []);
    setLoading(false);
  };

  const loadBidangUsaha = async () => {
    const res = await fetch("/api/system/settings/business-fields", {
      credentials: "include",
      cache: "no-store",
    });
    const json = await res.json();
    setBidangUsahaList(Array.isArray(json) ? json : []);
  };

  useEffect(() => {
    loadPricing();
    loadBidangUsaha();
  }, []);

  /* ================= DISCOUNT ================= */
  const handleDiscountRpChange = (raw: string) => {
    const val = parseRupiah(raw);
    setDiscountRp(val);
    if (price > 0) setDiscountPct(Number(((val / price) * 100).toFixed(2)));
  };

  const handleDiscountPctChange = (raw: string) => {
    const val = Number(raw);
    if (isNaN(val)) return;
    setDiscountPct(val);
    setDiscountRp(Math.round((price * val) / 100));
  };

  const final_price = useMemo(
    () => Math.max(price - discountRp, 0),
    [price, discountRp]
  );

  /* ================= SAVE ================= */
  const savePricing = async () => {
    if (!selectedKode || !price) return;

    await fetch(`${API}/system/settings/pricing/bidang`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bidang_usaha_kode: selectedKode,
        price,
        discount_rp: discountRp,
        discount_pct: discountPct,
        final_price,
      }),
    });

    setSelectedKode("");
    setPrice(0);
    setDiscountRp(0);
    setDiscountPct(0);
    loadPricing();
  };

  const deletePricing = async (id: string) => {
    if (!confirm("Hapus harga ini?")) return;

    await fetch(`${API}/system/settings/pricing/bidang/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    loadPricing();
  };

  const totalPricing = list.length;
  const totalValue = list.reduce((s, i) => s + (i.final_price || 0), 0);

  /* ==================== UI ==================== */
  return (
    <AdminGuard>
      <div className="w-full px-4 pb-28 space-y-8">
        <PageHeader
          title="Pengaturan Harga"
          subtitle="Harga langganan tahunan per bidang usaha"
          actions={
            <ActionButton variant="outline" onClick={() => router.back()}>
              Kembali
            </ActionButton>
          }
        />

        {/* SUMMARY */}
        <div className="grid md:grid-cols-3 gap-4">
          <SummaryCard
            title="Total Bidang"
            value={totalPricing}
            icon={Layers}
            accent="cyan"
          />
          <SummaryCard
            title="Akumulasi Harga"
            value={`Rp ${totalValue.toLocaleString("id-ID")}`}
            icon={Wallet}
            accent="emerald"
          />
          <SummaryCard
            title="Status Sistem"
            value="Pricing Aktif"
            icon={DollarSign}
            accent="indigo"
          />
        </div>

        {/* FORM */}
        <GlassCard className="grid md:grid-cols-6 gap-4 items-end">
          <SelectDropdown
            label="Bidang Usaha"
            options={bidangUsahaList.map((b) => ({
              label: b.nama,
              value: b.kode,
            }))}
            value={selectedKode}
            onChange={(value) => setSelectedKode(value as string)}
          />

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
            value={formatRupiah(final_price)}
            readOnly
          />

          <ActionButton onClick={savePricing}>
            Simpan
          </ActionButton>
        </GlassCard>

        {/* TABLE */}
        {!loading && list.length === 0 && (
          <EmptyState
            title="Belum Ada Harga"
            description="Tambahkan harga pertama untuk memulai."
          />
        )}

        {!loading && list.length > 0 && (
          <GlassCard className="p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left">Bidang Usaha</th>
                  <th className="px-4 py-3 text-right">Harga</th>
                  <th className="px-4 py-3 text-right">Diskon</th>
                  <th className="px-4 py-3 text-right">Final</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item) => {
                  const bidang = bidangUsahaList.find(
                    (b) => b.kode === item.bidang_usaha_kode
                  );

                  return (
                    <tr key={item.id} className="border-t dark:border-gray-700">
                      <td className="px-4 py-3 font-medium">
                        {bidang?.nama || item.bidang_usaha_kode}
                      </td>
                      <td className="px-4 py-3 text-right">
                        Rp {formatRupiah(item.price)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        Rp {formatRupiah(item.discount_rp || 0)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-500">
                        Rp {formatRupiah(item.final_price || 0)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <ActionButton
                            variant="ghost"
                            onClick={() =>
                              router.push(`/admin/settings/pricing/${item.id}`)
                            }
                          >
                            <Pencil size={18} />
                          </ActionButton>

                          <ActionButton
                            variant="ghost"
                            className="text-red-500"
                            onClick={() => deletePricing(item.id)}
                          >
                            <Trash2 size={18} />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </GlassCard>
        )}
      </div>
    </AdminGuard>
  );
}
