//=================================================================
// apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import SearchInput from "@/components/ui/forms/SearchInput";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Attendance = {
  id: string;
  nama: string;
  unit_name?: string;
  jabatan_name?: string;

  jam_masuk?: string;
  jam_pulang?: string;

  telat_menit?: number;
  lembur_menit?: number;
  status: string;

  latitude?: string;
  longitude?: string;
  foto_selfie?: string;
};

export default function AbsensiPage() {
  const [data, setData] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string | undefined>(
    new Date().toISOString().split("T")[0]
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] =
    useState<Attendance | null>(null);

  /* ================= FETCH ================= */
  useEffect(() => {
    if (!selectedDate) return;
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    if (!selectedDate) return;

    setLoading(true);
    try {
      const dateStr = new Date(selectedDate)
        .toISOString()
        .split("T")[0];

      const res = await fetch(
        `${API}/company-hrd/absensi?date=${selectedDate ?? ""}`,
        { credentials: "include" }
      );

      const json = await res.json();
      setData(json?.data ?? []);
    } catch (err) {
      console.error("Fetch absensi error:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER ================= */
  const filtered = data.filter((d) => {
    const matchStatus =
      !statusFilter || d.status === statusFilter;

    const matchSearch =
      !search ||
      d.nama.toLowerCase().includes(search.toLowerCase());

    return matchStatus && matchSearch;
  });

  /* ================= SUMMARY ================= */
  const summary = {
    total: data.length,
    hadir: data.filter((d) => d.status === "hadir").length,
    telat: data.filter((d) => d.status === "telat").length,
    cuti: data.filter((d) =>
      ["izin", "cuti", "sakit"].includes(d.status)
    ).length,
    alfa: data.filter((d) => d.status === "alfa").length,
  };

  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Monitoring Absensi"
        subtitle="Data kehadiran harian karyawan"
        className="mt-8"
      />
      {/* ================= SUMMARY CARDS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <SummaryCard
          title="Total Karyawan"
          value={summary.total}
        />
        <SummaryCard
          title="Hadir"
          value={summary.hadir}
          accent="emerald"
        />
        <SummaryCard
          title="Telat"
          value={summary.telat}
          accent="yellow"
        />
        <SummaryCard
          title="Izin / Cuti"
          value={summary.cuti}
          accent="blue"
        />
        <SummaryCard
          title="Alfa"
          value={summary.alfa}
          accent="red"
        />
      </div>

{/* ================= FILTER BAR ================= */}
<GlassCard>
  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
    
    {/* 1 */}
    <div className="lg:col-span-1">
      <DatePicker
        value={selectedDate}
        onChange={setSelectedDate}
      />
    </div>

    {/* 1 */}
    <div className="lg:col-span-1">
      <SelectPremium
        value={statusFilter}
        onChange={(v: any) => setStatusFilter(v)}
        options={[
          { label: "Semua Status", value: "" },
          { label: "Hadir", value: "hadir" },
          { label: "Telat", value: "telat" },
          { label: "Izin", value: "izin" },
          { label: "Cuti", value: "cuti" },
          { label: "Sakit", value: "sakit" },
          { label: "Alfa", value: "alfa" },
        ]}
      />
    </div>

    {/* 2 */}
    <div className="lg:col-span-2">
      <SearchInput
        placeholder="Cari nama karyawan..."
        value={search}
        onChange={(e: any) =>
          setSearch(e.target.value)
        }
      />
    </div>

  </div>
</GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard className="space-y-4">
        <div className="grid grid-cols-8 gap-2 px-4 py-3 text-xs font-semibold border-b">
          <div>No</div>
          <div>Nama</div>
          <div>Jabatan</div>
          <div>Masuk</div>
          <div>Pulang</div>
          <div>Lembur</div>
          <div>Status</div>
          <div>Aksi</div>
        </div>

        {filtered.map((k, i) => (
          <div
            key={k.id}
            className="grid grid-cols-8 gap-2 px-4 py-3 items-center rounded-xl hover:bg-muted transition cursor-pointer"
            onClick={() => setSelected(k)}
          >
            <div>{i + 1}</div>
            <div className="font-semibold">{k.nama}</div>
            <div>{k.jabatan_name || "-"}</div>
            <div>
              {k.jam_masuk
                ? new Date(k.jam_masuk).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "-"}
            </div>

            <div>
              {k.jam_pulang
                ? new Date(k.jam_pulang).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "-"}
            </div>
            <div>
              {k.lembur_menit
                ? `${k.lembur_menit} m`
                : "-"}
            </div>
            <div>
              <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                {k.status}
              </span>
            </div>
            <div className="text-primary text-sm">
              Detail
            </div>
          </div>
        ))}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            Tidak ada data untuk tanggal ini
          </div>
        )}
      </GlassCard>

      {/* ================= DETAIL MODAL ================= */}
        <BaseModal
          open={!!selected}
          onClose={() => setSelected(null)}
          title="Detail Absensi"
          className="max-w-4xl"
        >
        {selected && (
          <div className="grid md:grid-cols-2 gap-8">

            {/* LEFT SIDE */}
            <div className="space-y-5">

              <div>
                <p className="text-xl font-bold">
                  {selected.nama}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selected.jabatan_name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p>Jam Masuk</p>
                  <p className="font-semibold">
                    {selected.jam_masuk
                      ? new Date(selected.jam_masuk).toLocaleString("id-ID")
                      : "-"}
                  </p>
                </div>

                <div>
                  <p>Jam Pulang</p>
                  <p className="font-semibold">
                    {selected.jam_pulang
                      ? new Date(selected.jam_pulang).toLocaleString("id-ID")
                      : "-"}
                  </p>
                </div>

                <div>
                  <p>Telat</p>
                  <p>{selected.telat_menit || 0} menit</p>
                </div>

                <div>
                  <p>Lembur</p>
                  <p>{selected.lembur_menit || 0} menit</p>
                </div>
              </div>

              {selected.latitude && selected.longitude && (
                <ActionButton
                  variant="outline"
                  onClick={() =>
                    window.open(
                      `https://www.google.com/maps?q=${selected.latitude},${selected.longitude}`,
                      "_blank"
                    )
                  }
                >
                  Lihat Lokasi
                </ActionButton>
              )}
            </div>

            {/* RIGHT SIDE */}
            <div className="flex justify-center items-start">
              {selected.foto_selfie ? (
                <img
                  src={selected.foto_selfie}
                  alt="Selfie"
                  className="rounded-2xl border shadow-lg max-h-[400px] object-cover"
                />
              ) : (
                <div className="text-muted-foreground">
                  Tidak ada foto
                </div>
              )}
            </div>

          </div>
        )}
      </BaseModal>
    </div>
  );
}

