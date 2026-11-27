//======================================================================
// apps\web\app\dashboard\anggota-shu\rat\jadwal-rat\tambah-jadwal\page.tsx
//======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  ArrowLeft,
  MapPin,
  Video,
  Clock,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextInput from "@/components/ui/forms/TextInput";

/* =========================
 * TYPES
 * ========================= */

type SelectOption = {
  value: string;
  label: string;
};

/* =========================
 * HELPERS
 * ========================= */

const formatTanggal = (date: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jayapura",
  }).format(new Date(date));

/* =========================
 * PAGE
 * ========================= */

export default function TambahJadwalRatPage() {
  const router = useRouter();

  const [tahunBukuOptions, setTahunBukuOptions] = useState<SelectOption[]>([]);
  const [tahunBuku, setTahunBuku] = useState("");

  const [tanggalMulai, setTanggalMulai] = useState<string | null>(null);
  const [tanggalSelesai, setTanggalSelesai] = useState<string | null>(null);

  const [jamMulai, setJamMulai] = useState("09:00");
  const [jamSelesai, setJamSelesai] = useState("15:00");

  const [media, setMedia] = useState<"Offline" | "Online" | "Hybrid">("Offline");
  const [lokasi, setLokasi] = useState("");
  const [loading, setLoading] = useState(false);

  /* =========================
   * FETCH TAHUN BUKU
   * ========================= */

  useEffect(() => {
    async function fetchTahunBuku() {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/pengaturan-tahun-buku`,
        { credentials: "include" }
      );
      if (!res.ok) return;

      const json = await res.json();
      const raw = json.data ?? json;
      const list = Array.isArray(raw) ? raw : [raw];

      const options: SelectOption[] = list.map((t: any) => ({
        value: t.id,
        label: `${formatTanggal(t.tanggal_mulai)} s.d ${formatTanggal(
          t.tanggal_tutup
        )}`,
      }));

      setTahunBukuOptions(options);
      setTahunBuku(options[0]?.value ?? "");
    }

    fetchTahunBuku();
  }, []);

  /* =========================
   * SUBMIT
   * ========================= */

async function handleSubmit() {
  if (!tahunBuku || !tanggalMulai || !tanggalSelesai) return;

  // DatePicker Aruna -> string "YYYY-MM-DD"
  const tglMulai = String(tanggalMulai);
  const tglSelesai = String(tanggalSelesai);

  // Validasi jam sederhana (opsional tapi aman)
  if (!jamMulai || !jamSelesai) return;

  // Bangun ISO berbasis WIT (+09:00), lalu kirim UTC (standar backend)
  const mulaiISO = new Date(`${tglMulai}T${jamMulai}:00+09:00`).toISOString();
  const selesaiISO = new Date(`${tglSelesai}T${jamSelesai}:00+09:00`).toISOString();

  try {
    setLoading(true);

    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/jadwal`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Backend minta ANGKA tahun
          tahun_buku: Number(tglMulai.slice(0, 4)),
          tanggal_mulai: mulaiISO,
          tanggal_selesai: selesaiISO,
          media,
          lokasi: lokasi?.trim() || "-",
        }),
      }
    );

    router.push("/dashboard/anggota-shu/rat/jadwal-rat");
  } finally {
    setLoading(false);
  }
}
  /* =========================
   * RENDER
   * ========================= */

  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Tambah Jadwal RAT"
        subtitle="Pengaturan tanggal & waktu pelaksanaan RAT"
        icon={<CalendarPlus size={18} />}
        actions={
          <ActionButton
            size="sm"
            variant="ghost"
            icon={<ArrowLeft size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/rat/jadwal-rat")
            }
          >
            Kembali
          </ActionButton>
        }
      />

      <GlassCard className="w-full p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

          {/* ================= KIRI ================= */}
          <div className="space-y-6">
            <SearchableSelect
              key={tahunBukuOptions.length}
              label="Tahun Buku"
              options={tahunBukuOptions}
              value={tahunBuku}
              onChange={(v) => setTahunBuku(v as string)}
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <DatePicker
                label="Tanggal Mulai RAT"
                value={tanggalMulai ?? undefined}
                onChange={(v) => setTanggalMulai(v ?? null)}
              />
              <TextInput
                label="Jam Mulai RAT (WIT)"
                type="time"
                value={jamMulai}
                onChange={(v) => setJamMulai(String(v))}
                iconLeft={<Clock size={14} />}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DatePicker
                label="Tanggal Selesai RAT"
                value={tanggalSelesai ?? undefined}
                onChange={(v) => setTanggalSelesai(v ?? null)}
                minDate={tanggalMulai ? new Date(tanggalMulai) : undefined}
              />
              <TextInput
                label="Jam Selesai RAT (WIT)"
                type="time"
                value={jamSelesai}
                onChange={(v) => setJamSelesai(String(v))}
                iconLeft={<Clock size={14} />}
              />
            </div>
          </div>

          {/* ================= KANAN ================= */}
          <div className="space-y-6">
            <SearchableSelect
              label="Media Pelaksanaan"
              options={[
                { value: "Offline", label: "Offline" },
                { value: "Online", label: "Online" },
                { value: "Hybrid", label: "Hybrid" },
              ]}
              value={media}
              onChange={(v) => setMedia(v as any)}
              required
            />

            <TextInput
              label="Lokasi Pelaksanaan"
              placeholder="Aula Koperasi / Zoom / Google Meet"
              value={lokasi}
              onChange={(v) => setLokasi(String(v))}
              iconLeft={
                media === "Offline"
                  ? <MapPin size={14} />
                  : <Video size={14} />
              }
            />
          </div>
        </div>

        <div className="mt-10 flex justify-end gap-3">
          <ActionButton
            variant="ghost"
            onClick={() =>
              router.push("/dashboard/anggota-shu/rat/jadwal-rat")
            }
          >
            Batal
          </ActionButton>

          <ActionButton loading={loading} onClick={handleSubmit}>
            Simpan Jadwal RAT
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}