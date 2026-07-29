//===========================================================
// D:\aruna\apps\web\app\(public)\event\voucher\[id]\page.tsx
//===========================================================

"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Ticket, CalendarDays, MapPin, Info } from "lucide-react";
import SectionTitle from "@/components/ui/common/SectionTitle";
import GlassCard from "@/components/ui/cards/GlassCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import SmartImage from "@/components/ui/common/SmartImage";
import { QRCodeCanvas } from "qrcode.react";

export default function EventVoucherPage() {
  const params = useParams();
  const voucherId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [voucher, setVoucher] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState(""); // 🔥 untuk hindari error window

  const formatDate = (d?: string | Date) =>
    d ? new Date(d).toLocaleDateString("id-ID") : "-";

  // ambil origin browser (client only)
  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  // fetch voucher
  useEffect(() => {
    if (!voucherId) {
      setLoading(false);
      return;
    }

    const loadVoucher = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/sales/vouchers/public/${voucherId}`
        );

        if (!res.ok) throw new Error("Voucher not found");

        const json = await res.json();
        setVoucher(json.data);
      } catch (e) {
        console.error("Gagal ambil voucher", e);
        setVoucher(null);
      } finally {
        setLoading(false);
      }
    };

    loadVoucher();
  }, [voucherId]);

  if (loading) return <div className="p-10">Memuat voucher...</div>;
  if (!voucher) return <div className="p-10">Voucher tidak ditemukan</div>;

  return (
    <main className="max-w-[1440px] mx-auto px-6 py-10 space-y-8">
      <div className="grid lg:grid-cols-3 gap-10">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-8">

          <InteractiveCard className="overflow-hidden">
            <div className="h-64 relative">
              <SmartImage
                src={voucher?.event?.banner_url ?? "/placeholder-event.jpg"}
                alt={voucher?.code_prefix ?? "Voucher"}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 space-y-3">
              <h2 className="text-2xl font-bold">
                {voucher?.code_prefix ?? "Voucher Event"}
              </h2>

              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <CalendarDays size={16} />
                  {voucher?.valid_from && voucher?.valid_until
                    ? `${formatDate(voucher.valid_from)} – ${formatDate(voucher.valid_until)}`
                    : "-"}
                </span>

                <span className="flex items-center gap-1">
                  <MapPin size={16} />
                  {voucher?.event?.city ?? "-"}
                </span>
              </div>
            </div>
          </InteractiveCard>

          <div className="space-y-4">
            <SectionTitle title="Deskripsi Voucher" />
            <GlassCard className="p-6 text-sm text-gray-600 dark:text-gray-300">
              {voucher?.description ?? "Tidak ada deskripsi."}
            </GlassCard>
          </div>

        </div>

        {/* RIGHT */}
        <div className="space-y-6">
          <GlassCard className="p-6 space-y-4">
            <div className="text-sm text-gray-500">Harga Voucher</div>
            <div className="text-2xl font-bold text-orange-600">
              Rp {Number(voucher?.price ?? 0).toLocaleString("id-ID")}
            </div>

            <div className="flex flex-col items-center pt-4">
              <QRCodeCanvas
                value={`${origin}/event/voucher/${voucher?.id}`}
                size={140}
                level="H"
              />
              <div className="text-[10px] text-gray-400 mt-2">
                Scan kode ini saat masuk event
              </div>
            </div>

            <QuickAction
              label="Beli Voucher"
              icon={Ticket}
            />
          </GlassCard>

          <InteractiveCard className="p-6 space-y-2 text-xs text-gray-500">
            <div className="flex items-start gap-2">
              <Info size={14} />
              Voucher tidak dapat dikembalikan setelah dibeli.
            </div>
          </InteractiveCard>
        </div>

      </div>
    </main>
  );
}
