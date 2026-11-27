//=================================================================
// apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  Clock3,
  UserCheck,
  UserMinus,
  UsersRound,
} from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import DatePicker from "@/components/ui/forms/DatePicker";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import SearchInput from "@/components/ui/forms/SearchInput";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmployeeRequestsPanel from "./components/EmployeeRequestsPanel";
import AbsensiSectionSwitch, { type AbsensiSection } from "./components/AbsensiSectionSwitch";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Attendance = {
  id: string;
  nama: string;
  unit_name?: string;
  jabatan_name?: string;
  penempatan_name?: string;

  jam_masuk?: string;
  jam_pulang?: string;

  telat_menit?: number;
  lembur_menit?: number;
  status: string;

  latitude?: string;
  longitude?: string;
  foto_selfie?: string;
};

function formatTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function attendanceStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case "hadir": return "bg-emerald-500/10 text-emerald-700";
    case "telat": return "bg-amber-500/10 text-amber-700";
    case "izin":
    case "cuti":
    case "sakit": return "bg-blue-500/10 text-blue-700";
    case "alfa": return "bg-red-500/10 text-red-700";
    default: return "bg-[var(--surface-soft)] text-[var(--text-soft)]";
  }
}

export default function AbsensiPage() {
  const [activeSection, setActiveSection] = useState<AbsensiSection>("attendance");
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

  const columns: DataTableColumn<Attendance>[] = [
    {
      key: "row_number",
      label: "NO.",
      width: "5%",
      align: "center",
      render: (_row, index) => <span className="text-[var(--text-soft)]">{index + 1}</span>,
    },
    {
      key: "nama",
      label: "KARYAWAN",
      width: "19%",
      render: (row) => <span className="font-semibold">{row.nama || "—"}</span>,
    },
    {
      key: "penempatan_name",
      label: "PENEMPATAN",
      width: "16%",
      render: (row) => <span className="text-[var(--text-soft)]">{row.penempatan_name || "Kantor Pusat"}</span>,
    },
    {
      key: "jabatan_name",
      label: "JABATAN",
      width: "16%",
      render: (row) => <span className="text-[var(--text-soft)]">{row.jabatan_name || "—"}</span>,
    },
    {
      key: "jam_masuk",
      label: "MASUK",
      width: "11%",
      render: (row) => <span className="whitespace-nowrap">{formatTime(row.jam_masuk)}</span>,
    },
    {
      key: "jam_pulang",
      label: "PULANG",
      width: "11%",
      render: (row) => <span className="whitespace-nowrap">{formatTime(row.jam_pulang)}</span>,
    },
    {
      key: "lembur_menit",
      label: "LEMBUR",
      width: "10%",
      render: (row) => <span className="whitespace-nowrap">{row.lembur_menit ? `${row.lembur_menit} mnt` : "—"}</span>,
    },
    {
      key: "status",
      label: "STATUS",
      width: "12%",
      render: (row) => <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${attendanceStatusClass(row.status)}`}>{row.status || "—"}</span>,
    },
  ];

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      <PageHeader
        title="Absensi & Cuti"
        subtitle="Pantau kehadiran dan pengajuan izin, cuti, serta lembur karyawan"
        className="mt-6"
      />
      {activeSection === "requests" ? (
        <EmployeeRequestsPanel section={activeSection} onSectionChange={setActiveSection} />
      ) : <>
      {/* ================= SUMMARY CARDS ================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <SummaryCard
          icon={UsersRound}
          title="Total Tercatat"
          value={summary.total}
        />
        <SummaryCard
          icon={UserCheck}
          title="Hadir"
          value={summary.hadir}
          accent="emerald"
        />
        <SummaryCard
          icon={Clock3}
          title="Telat"
          value={summary.telat}
          accent="yellow"
        />
        <SummaryCard
          icon={CalendarCheck2}
          title="Izin / Cuti"
          value={summary.cuti}
          accent="blue"
        />
        <SummaryCard
          icon={UserMinus}
          title="Alfa"
          value={summary.alfa}
          accent="red"
        />
      </div>

      <AbsensiSectionSwitch value={activeSection} onChange={setActiveSection} />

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
      <SearchableSelect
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
        onChange={setSearch}
      />
    </div>

  </div>
</GlassCard>

      {/* ================= TABLE ================= */}
      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        onRowClick={(row) => setSelected(row)}
        minWidth={760}
        loading={loading}
        emptyText="Tidak ada data absensi untuk tanggal dan filter yang dipilih."
        headerVariant="theme"
        className="w-full"
        tableClassName="text-xs"
      />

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
                <p className="text-sm text-muted-foreground">
                  Penempatan: {selected.penempatan_name || "Kantor Pusat"}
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
      </>}
    </div>
  );
}

