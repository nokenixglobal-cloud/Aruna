//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\absensi-cuti\components\EmployeeRequestsPanel.tsx
//=======================================================================================
"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardList,
  Search,
  UserRound,
  XCircle,
} from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import EmptyState from "@/components/ui/common/EmptyState";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import AbsensiSectionSwitch, { type AbsensiSection } from "./AbsensiSectionSwitch";
import { useCompanyEmployeeRequests } from "../hooks/useCompanyEmployeeRequests";
import {
  formatRequestDate,
  getRequestSummary,
  getRequestTypeLabel,
  normalizeRequestStatus,
  type RequestStatusFilter,
} from "../utils/employeeRequest";
import type { EmployeeRequest } from "../types/employeeRequest";

const filters: { value: RequestStatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
];

type Props = {
  section: AbsensiSection;
  onSectionChange: (value: AbsensiSection) => void;
};

function statusLabel(status: string) {
  const normalized = normalizeRequestStatus(status);
  if (normalized === "pending") return "Menunggu";
  if (normalized === "approved") return "Disetujui";
  if (normalized === "rejected") return "Ditolak";
  return status || "Status tidak diketahui";
}

function statusClass(status: string) {
  const normalized = normalizeRequestStatus(status);
  if (normalized === "approved") return "bg-emerald-500/10 text-emerald-700";
  if (normalized === "rejected") return "bg-red-500/10 text-red-700";
  return "bg-amber-500/10 text-amber-700";
}

export default function EmployeeRequestsPanel({ section, onSectionChange }: Props) {
  const { requests, loading, error, refresh } = useCompanyEmployeeRequests();
  const [status, setStatus] = useState<RequestStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<(typeof requests)[number] | null>(null);
  const summary = useMemo(() => getRequestSummary(requests), [requests]);
  const visibleRequests = useMemo(() => requests.filter((request) => {
    const normalizedStatus = normalizeRequestStatus(request.approval_status);
    const matchesStatus = status === "all" || normalizedStatus === status;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [request.nama, request.jabatan_name, request.reason,
      getRequestTypeLabel(request.request_type)].some((value) => String(value ?? "").toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  }), [requests, search, status]);
  const columns: DataTableColumn<EmployeeRequest>[] = [
    {
      key: "row_number",
      label: "NO.",
      width: "5%",
      align: "center",
      render: (_request, index) => <span className="text-[var(--text-soft)]">{index + 1}</span>,
    },
    {
      key: "nama",
      label: "KARYAWAN",
      width: "19%",
      render: (request) => (
        <div className="flex min-w-0 items-start gap-2">
          <UserRound size={15} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{request.nama || "Karyawan"}</p>
            <p className="truncate text-[10px] text-[var(--text-soft)]">{request.jabatan_name || request.email || "Jabatan tidak tersedia"}</p>
          </div>
        </div>
      ),
    },
    {
      key: "penempatan_name",
      label: "PENEMPATAN",
      width: "16%",
      render: (request) => <span className="text-[11px] text-[var(--text-soft)]">{request.penempatan_name || "Kantor Pusat"}</span>,
    },
    {
      key: "request_type",
      label: "JENIS",
      width: "11%",
      render: (request) => <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-semibold">{getRequestTypeLabel(request.request_type)}</span>,
    },
    {
      key: "request_date",
      label: "TANGGAL",
      width: "11%",
      render: (request) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-[var(--text-soft)]"><CalendarDays size={13} />{formatRequestDate(request.request_date)}</span>,
    },
    {
      key: "reason",
      label: "KETERANGAN",
      width: "23%",
      render: (request) => {
        const isOvertime = String(request.request_type).toUpperCase() === "OVERTIME";
        return (
          <div className="min-w-0 text-[11px] text-[var(--text-soft)]">
            {isOvertime && (request.overtime_start || request.overtime_end) && (
              <p className="mb-0.5 inline-flex items-center gap-1 whitespace-nowrap font-semibold text-[var(--fg)]">
                <Clock3 size={12} />
                {request.overtime_start ? new Date(request.overtime_start).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "—"}
                {" – "}
                {request.overtime_end ? new Date(request.overtime_end).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "—"}
              </p>
            )}
            <p className="line-clamp-2">{request.reason?.trim() || "Tidak ada keterangan"}</p>
          </div>
        );
      },
    },
    {
      key: "approval_status",
      label: "STATUS",
      width: "15%",
      render: (request) => <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(request.approval_status)}`}>{statusLabel(request.approval_status)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard icon={ClipboardList} title="Total Pengajuan" value={summary.total} />
        <SummaryCard icon={Clock3} title="Menunggu" value={summary.pending} accent="yellow" />
        <SummaryCard icon={CheckCircle2} title="Disetujui" value={summary.approved} accent="emerald" />
        <SummaryCard icon={XCircle} title="Ditolak" value={summary.rejected} accent="red" />
      </div>

      <AbsensiSectionSwitch value={section} onChange={onSectionChange} />

      <GlassCard className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SegmentedControl options={filters} value={status} onChange={setStatus}
            ariaLabel="Filter status pengajuan" size="sm" className="w-auto shrink-0" />
          <div className="flex gap-2">
            <div className="min-w-[220px] flex-1">
              <SearchInput placeholder="Cari karyawan atau alasan..." value={search}
                onChange={setSearch} />
            </div>
            <ActionButton type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              Muat ulang
            </ActionButton>
          </div>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-300/60 bg-red-500/5 px-4 py-3 text-sm text-red-700">{error}</div>}
      </GlassCard>

      {loading ? (
        <DataTable columns={columns} data={[]} loading minWidth={820} headerVariant="theme" className="w-full" />
      ) : !error && visibleRequests.length === 0 ? (
        <EmptyState
          title={search ? "Pengajuan tidak ditemukan" : "Belum ada pengajuan"}
          description={search ? "Coba ubah kata pencarian atau filter status." : "Pengajuan izin, cuti, dan lembur karyawan akan tampil di sini."}
          icon={<Search size={22} />}
          variant="compact"
        />
      ) : !error ? (
        <DataTable
          columns={columns}
          data={visibleRequests}
          getRowKey={(request) => request.id}
            onRowClick={(request) => setSelectedRequest(request)}
          minWidth={820}
          headerVariant="theme"
          className="w-full"
          tableClassName="text-xs"
        />
      ) : null}
      <p className="text-xs text-[var(--text-soft)]">Persetujuan dan penolakan tetap dilakukan melalui Workflow Approval.</p>

      <BaseModal
        open={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title={selectedRequest ? `Detail ${getRequestTypeLabel(selectedRequest.request_type)}` : "Detail Pengajuan"}
        className="max-w-2xl"
      >
        {selectedRequest && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{selectedRequest.nama || "Karyawan"}</h3>
                <p className="text-sm text-[var(--text-soft)]">{selectedRequest.jabatan_name || selectedRequest.email || "Jabatan tidak tersedia"}</p>
                <p className="text-sm text-[var(--text-soft)]">Penempatan: {selectedRequest.penempatan_name || "Kantor Pusat"}</p>
              </div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass(selectedRequest.approval_status)}`}>
                {statusLabel(selectedRequest.approval_status)}
              </span>
            </div>
            <div className="grid gap-4 rounded-2xl bg-[var(--surface-soft)] p-4 sm:grid-cols-2">
              <div><p className="text-xs text-[var(--text-soft)]">Jenis Pengajuan</p><p className="mt-1 font-semibold">{getRequestTypeLabel(selectedRequest.request_type)}</p></div>
              <div><p className="text-xs text-[var(--text-soft)]">Tanggal Pengajuan</p><p className="mt-1 font-semibold">{formatRequestDate(selectedRequest.request_date)}</p></div>
              {String(selectedRequest.request_type).toUpperCase() === "OVERTIME" && <div className="sm:col-span-2"><p className="text-xs text-[var(--text-soft)]">Waktu Lembur</p><p className="mt-1 font-semibold">{selectedRequest.overtime_start ? new Date(selectedRequest.overtime_start).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "—"} – {selectedRequest.overtime_end ? new Date(selectedRequest.overtime_end).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "—"}</p></div>}
              <div className="sm:col-span-2"><p className="text-xs text-[var(--text-soft)]">Alasan / Keterangan</p><p className="mt-1 whitespace-pre-wrap font-medium">{selectedRequest.reason?.trim() || "Tidak ada keterangan"}</p></div>
            </div>
            <p className="text-xs text-[var(--text-soft)]">Untuk menyetujui atau menolak, buka pengajuan ini melalui Workflow Approval.</p>
          </div>
        )}
      </BaseModal>
    </div>
  );
}
