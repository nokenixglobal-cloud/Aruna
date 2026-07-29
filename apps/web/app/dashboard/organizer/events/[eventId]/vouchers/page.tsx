//=============================================================================
// D:\aruna\apps\web\app\dashboard\organizer\events\[eventId]\vouchers\page.tsx
//=============================================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TicketPercent, PlusCircle } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import QuickAction from "@/components/ui/buttons/QuickAction";

type VoucherTemplate = {
  id: string;
  code_prefix: string;
  discount_type: string;
  discount_value: number;
  usage_limit: number;
  valid_from: string;
  valid_until: string;
};

export default function OrganizerVouchersPage() {
  const pathname = usePathname();
  const match = pathname.match(/\/events\/([^/]+)/);
  const eventId = match?.[1];

  const [vouchers, setVouchers] = useState<VoucherTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const load = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/sales/vouchers/event/${eventId}`,
          { credentials: "include" }
        );

        const json = await res.json();
        setVouchers(json.data || []);
      } catch {
        setVouchers([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [eventId]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("id-ID");

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Vouchers & Promotions"
        subtitle="Kelola diskon, kupon, dan program promosi untuk event ini"
        icon={<TicketPercent size={16} />}
        gradient
        className="mt-5"
      />

      <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Promo Event Aktif
          </h2>
          <p className="text-xs text-gray-500">
            Buat voucher baru atau kelola promo yang sedang berjalan
          </p>
        </div>

        {eventId && (
          <QuickAction
            label="Buat Voucher"
            icon={PlusCircle}
            href={`/dashboard/organizer/events/${eventId}/vouchers/create`}
            primary
          />
        )}
      </GlassCard>

      <GlassCard className="p-5 space-y-6">
        <SectionTitle
          title="Daftar Voucher"
          subtitle="Voucher aktif, terjadwal, maupun yang telah berakhir"
        />

        {loading ? (
          <div className="text-sm text-gray-400">Memuat voucher...</div>
        ) : vouchers.length === 0 ? (
          <div className="text-sm text-gray-400">Belum ada voucher.</div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {vouchers.map((v) => (
              <InteractiveCard key={v.id} className="p-6 space-y-2">
                <div className="font-semibold text-base">
                  {v.code_prefix || "Voucher"}
                </div>

                <div className="text-xs text-gray-500">
                  {v.discount_type === "percent"
                    ? `Diskon ${v.discount_value}%`
                    : `Potongan Rp ${v.discount_value.toLocaleString("id-ID")}`}
                </div>

                <div className="text-xs text-gray-400">
                  Berlaku: {formatDate(v.valid_from)} – {formatDate(v.valid_until)}
                </div>

                <div className="text-xs text-gray-400">
                  Kuota: {v.usage_limit} penggunaan
                </div>
              </InteractiveCard>
            ))}

            {eventId && (
              <Link href={`/dashboard/organizer/events/${eventId}/vouchers/create`}>
                <InteractiveCard
                  className="
                    p-6 space-y-2
                    border-dashed border-2 border-gray-300 dark:border-gray-700
                    flex flex-col items-center justify-center
                    text-gray-400 text-sm
                    hover:border-turquoise hover:text-turquoise
                    transition cursor-pointer
                  "
                >
                  <div className="text-2xl">＋</div>
                  <div>Tambah Voucher Baru</div>
                </InteractiveCard>
              </Link>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
