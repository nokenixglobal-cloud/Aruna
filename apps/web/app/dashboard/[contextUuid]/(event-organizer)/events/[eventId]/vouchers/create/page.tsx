//==================================================================
// apps\web\app\dashboard\organizer\events\[eventId]\vouchers\create\page.tsx
//==================================================================

"use client";

import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import {
  TicketPercent,
  ArrowLeft,
  CalendarDays,
  Percent,
  Hash,
  Coins,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function CreateVoucherPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.eventId as string;

  const [voucherType, setVoucherType] = useState<string>();
  const [startDate, setStartDate] = useState<string>();
  const [endDate, setEndDate] = useState<string>();
  const [prefix, setPrefix] = useState("");
  const [startNum, setStartNum] = useState("");
  const [endNum, setEndNum] = useState("");
  const [price, setPrice] = useState("");
  const [discountType, setDiscountType] = useState<string>("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const formatRupiah = (val: string | number) => {
    const num = String(val).replace(/\D/g, "");
    return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const toNumber = (v: string) => Number(v.replace(/\./g, ""));

  const handleGenerate = async () => {
    if (!startDate || !endDate) return alert("Tanggal belum lengkap");

    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sales/vouchers/template`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          voucherType,
          codePrefix: prefix,
          numberStart: Number(startNum),
          numberEnd: Number(endNum),
          price: toNumber(price),
          discountType,
          discountValue: Number(discountValue),
          usageLimit: Number(usageLimit || 1),
          validFrom: startDate,
          validUntil: endDate,
          description: desc,
        }),
      });

      if (!res.ok) throw new Error("Gagal generate voucher");

      alert("Voucher berhasil dibuat!");
      router.push(`/dashboard/organizer/events/${eventId}/vouchers`);
    } catch (e) {
      alert("Terjadi kesalahan saat generate voucher");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Buat Voucher Massal"
        subtitle="Generate banyak voucher sekaligus untuk event Anda"
        icon={<TicketPercent size={16} />}
        gradient
        className="mt-5"
        actions={
          <QuickAction
            label="Kembali"
            icon={ArrowLeft}
            onClick={() => router.back()}
          />
        }
      />

      <GlassCard className="p-8 space-y-10">

        <FormSection title="Informasi Utama Voucher">
          <div className="grid md:grid-cols-3 gap-8">
            <SearchableSelect
              label="Jenis Voucher"
              options={[
                { label: "Voucher Standar (Massal)", value: "bulk" },
                { label: "Voucher Tunggal", value: "single" },
              ]}
              value={voucherType}
              onChange={(v) => setVoucherType(v as string)}
            />
            <DatePicker label="Tanggal Mulai Berlaku" value={startDate} onChange={setStartDate} icon={<CalendarDays size={16} />} />
            <DatePicker label="Tanggal Berakhir" value={endDate} onChange={setEndDate} icon={<CalendarDays size={16} />} />
          </div>
        </FormSection>

        <FormSection title="Generator Kode Voucher">
          <div className="grid md:grid-cols-4 gap-8">
            <TextInput label="Prefix Kode" value={prefix} onChange={setPrefix} iconLeft={<Hash size={16} />} />
            <TextInput label="Nomor Awal" type="number" value={startNum} onChange={setStartNum} />
            <TextInput label="Nomor Akhir" type="number" value={endNum} onChange={setEndNum} />
            <TextInput label="Harga Voucher" value={price} onChange={(v) => setPrice(formatRupiah(v))} iconLeft={<Coins size={16} />} />
          </div>
        </FormSection>

        <FormSection title="Pengaturan Diskon & Kuota">
          <div className="grid md:grid-cols-3 gap-8">
            <SearchableSelect
              label="Jenis Diskon"
              options={[
                { label: "Persentase (%)", value: "percent" },
                { label: "Potongan Nominal", value: "amount" },
              ]}
              value={discountType}
              onChange={(v) => setDiscountType(v as string)}
            />
            <TextInput label="Nilai Diskon" value={discountValue} onChange={setDiscountValue} iconLeft={<Percent size={16} />} />
            <TextInput label="Kuota Penggunaan" type="number" value={usageLimit} onChange={setUsageLimit} />
          </div>
        </FormSection>

        <FormSection title="Keterangan Voucher">
          <TextAreaInput label="Deskripsi" value={desc} onChange={setDesc} />
        </FormSection>

        <div className="pt-6 flex justify-end gap-3">
          <QuickAction label="Batal" onClick={() => router.back()} />
          <QuickAction
            label={loading ? "Memproses..." : "Generate Voucher"}
            variant="primary"
            onClick={handleGenerate}
          />
        </div>

      </GlassCard>
    </main>
  );
}
