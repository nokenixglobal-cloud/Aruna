//==============================================
// D:\aruna\apps\web\app\(public)\event\organizer\events\create\page.tsx
//==============================================

//==============================================
// D:\aruna\apps\web\app\(public)\event\organizer\events\create\page.tsx
//==============================================

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Ticket,
  Send,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import UploadField from "@/components/ui/forms/UploadField";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import QuickAction from "@/components/ui/buttons/QuickAction";

export default function CreateEventPage() {
  const router = useRouter();

  const [submitting, setSubmitting] = useState(false);
  const [enableCoupon, setEnableCoupon] = useState(false);

  const [provinsi, setProvinsi] = useState<{ id: string; name: string } | null>(null);
  const [kabupaten, setKabupaten] = useState<{ id: string; name: string } | null>(null);
  const [category, setCategory] = useState<string>();
  const [name, setName] = useState("");

  const [startDate, setStartDate] = useState<string | undefined>();
  const [endDate, setEndDate] = useState<string | undefined>();
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [bannerPreview]);

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("start_date", startDate ?? "");
      formData.append("end_date", endDate ?? "");
      formData.append("location", location);
      formData.append("description", description);

      if (bannerFile) formData.append("banner", bannerFile);
      if (category) formData.append("category", category);
      if (provinsi?.id) formData.append("provinsi_id", provinsi.id);
      if (kabupaten?.id) formData.append("kabupaten_id", kabupaten.id);
      formData.append("enable_coupon", String(enableCoupon));

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("SERVER ERROR:", data);
        alert(data.message || "Server menolak request");
        return;
      }

      router.push("/dashboard/organizer/events");

    } catch (err) {
      console.error("FETCH ERROR:", err);
      alert("Tidak bisa terhubung ke server");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Ajukan Event Baru"
        subtitle="Lengkapi data event untuk diajukan ke sistem dan menunggu persetujuan admin"
        className="mt-5"
        actions={
          <QuickAction
            label="Kembali"
            Icon={ArrowLeft}
            onClick={() => router.back()}
          />
        }
      />

      <GlassCard className="p-8 space-y-10">

        <FormSection title="Detail Dasar Event">
          <div className="grid md:grid-cols-2 gap-8">
            <TextInput
              label="Nama Event"
              iconLeft={<CalendarDays size={16} />}
              value={name}
              onChange={(val) => setName(String(val))}
            />

            <SelectDropdown
              label="Kategori Event"
              value={category}
              onChange={(v) => setCategory(v as string)}
              options={[
                { label: "Pameran", value: "expo" },
                { label: "Festival", value: "festival" },
                { label: "Konser", value: "concert" },
                { label: "Bazar", value: "bazaar" },
              ]}
            />

            <DatePicker label="Tanggal Mulai" value={startDate} onChange={setStartDate} />
            <DatePicker label="Tanggal Selesai" value={endDate} onChange={setEndDate} />
          </div>
        </FormSection>

        <FormSection title="Lokasi Event">
          <div className="grid md:grid-cols-2 gap-8">

            <AutoCompleteInput
              label="Provinsi"
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/provinsi`}
              value={provinsi?.id || ""}
              displayValue={provinsi?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                if (!item || !v) {
                  setProvinsi(null);
                  setKabupaten(null);
                  return;
                }
                setProvinsi({ id: String(v), name: String(item.name) });
                setKabupaten(null);
              }}
            />

            <AutoCompleteInput
              label="Kabupaten / Kota"
              disabled={!provinsi}
              fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/wilayah/kabupaten?provinsi_id=${provinsi?.id}`}
              value={kabupaten?.id || ""}
              displayValue={kabupaten?.name || ""}
              valueKey="id"
              labelKey="name"
              onChange={(v, item) => {
                if (!item || !v) {
                  setKabupaten(null);
                  return;
                }
                setKabupaten({ id: String(v), name: String(item.name) });
              }}
            />
          </div>

          <TextAreaInput
            label="Alamat Lengkap Lokasi Event"
            iconLeft={<MapPin size={16} />}
            value={location}
            onChange={(val) => setLocation(String(val))}
          />
        </FormSection>

        <FormSection title="Deskripsi Event">
          <TextAreaInput
            label="Jelaskan konsep dan tujuan event Anda"
            value={description}
            onChange={(val) => setDescription(String(val))}
          />
        </FormSection>

        <FormSection title="Banner Event">
          <div className="w-full col-span-2">
            <UploadField
              label="Upload Banner Event"
              layout="banner"
              multiple
              onChange={(files) => setBannerFile(files[0] || null)}
            />
          </div>
        </FormSection>

        <FormSection title="Pengaturan Kupon Event">
          <CheckboxFilterItem
            label="Aktifkan sistem kupon event"
            checked={enableCoupon}
            onChange={setEnableCoupon}
          />

          {enableCoupon && (
            <TextInput
              label="Harga Kupon Masuk"
              iconLeft={<Ticket size={16} />}
            />
          )}
        </FormSection>

        <div className="pt-6 flex justify-end gap-3">
          <QuickAction label="Batal" onClick={() => router.back()} />

          <QuickAction
            label={submitting ? "Mengirim..." : "Ajukan Event"}
            Icon={Send}
            variant="primary"
            onClick={handleSubmit}
          />
        </div>

      </GlassCard>
    </main>
  );
}
