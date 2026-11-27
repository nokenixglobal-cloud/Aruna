//==============================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\page.tsx
//==============================================================

"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  UserMinus,
  UserPlus,
  UsersRound,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import ManpowerList from "./components/ManpowerList";
import ManpowerFormDrawer from "./components/ManpowerFormDrawer";
import ManpowerDetailDrawer from "./components/ManpowerDetailDrawer";
import ManpowerDeleteModal from "./components/ManpowerDeleteModal";
import ManpowerOffboardModal from "./components/ManpowerOffboardModal";
import { useManpower } from "./hooks/useManpower";
import type { Manpower, ManpowerFormValues } from "./types/manpower";

export default function ManpowerPage() {
  const {
    data,
    units,
    jabatanByPlacement,
    loading,
    saving,
    deleting,
    offboarding,
    saveManpower,
    removeManpower,
    markManpowerInactive,
  } = useManpower();

  const [formOpen, setFormOpen] = useState(false);
  const [placementId, setPlacementId] = useState("COMPANY");
  const [placementName, setPlacementName] = useState("Company");
  const [detail, setDetail] = useState<Manpower | null>(null);
  const [editing, setEditing] = useState<Manpower | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Manpower | null>(null);
  const [password, setPassword] = useState("");
  const [offboardTarget, setOffboardTarget] = useState<Manpower | null>(null);
  const [offboardPassword, setOffboardPassword] = useState("");

  const availableJabatan = jabatanByPlacement[placementId] ?? [];

  const summary = useMemo(() => ({
    total: data.length,
    pending: data.filter((item) => item.status === "pending").length,
    approved: data.filter((item) => item.status === "approved" && item.employment_status !== "inactive").length,
    inactive: data.filter((item) => item.employment_status === "inactive").length,
  }), [data]);

  const handleCreate = (id: string, name: string) => {
    setEditing(null);
    setPlacementId(id);
    setPlacementName(name);
    setFormOpen(true);
  };

  const handleEdit = (item: Manpower) => {
    setEditing(item);
    const editPlacementId = item.unit_id || "COMPANY";
    setPlacementId(editPlacementId);
    setPlacementName(
      item.penempatan_name ||
        (editPlacementId === "COMPANY" ? "Company" : "Unit Usaha"),
    );
    setFormOpen(true);
  };

  const handleSave = async (values: ManpowerFormValues, documents: File[]) => {
    await saveManpower(values, documents);
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await removeManpower(deleteTarget.id, password);
    setDeleteTarget(null);
    setPassword("");
  };

  const handleOffboard = async () => {
    if (!offboardTarget) return;
    await markManpowerInactive(offboardTarget.id, offboardPassword);
    setOffboardTarget(null);
    setOffboardPassword("");
  };

  return (
    <div className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Manpower"
        subtitle="Pantau dan kelola data manpower di Company maupun setiap Unit Usaha."
        className="mt-6"
      />

        <section aria-label="Ringkasan manpower" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={UsersRound}
          title="Total Manpower"
          value={loading ? "—" : summary.total}
          description="Seluruh penempatan"
          accent="primary"
        />
        <SummaryCard
          icon={Clock3}
          title="Menunggu Persetujuan"
          value={loading ? "—" : summary.pending}
          description="Perlu ditinjau"
          tone="warning"
        />
        <SummaryCard
          icon={CheckCircle2}
          title="Aktif"
          value={loading ? "—" : summary.approved}
          description="Akses Company tersedia"
          tone="success"
        />
        <SummaryCard
          icon={UserMinus}
          title="Nonaktif"
          value={loading ? "—" : summary.inactive}
          description="Keluar dari Company"
          tone="warning"
        />
      </section>

      <section aria-labelledby="manpower-list-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <h2 id="manpower-list-heading" className="text-lg font-bold tracking-tight">
              Daftar Manpower
            </h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Data dikelompokkan menurut Company dan Unit Usaha.
            </p>
          </div>
          {!loading && (
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-medium text-[var(--text-soft)]">
              {summary.total} data
            </span>
          )}
        </div>

        {loading ? (
          <GlassCard className="flex min-h-40 items-center justify-center">
            <p className="animate-pulse text-sm font-medium text-[var(--text-soft)]">
              Memuat data manpower…
            </p>
          </GlassCard>
        ) : (
          <ManpowerList
            data={data}
            units={units}
            onCreate={handleCreate}
            onDetail={setDetail}
            onEdit={handleEdit}
            onDelete={setDeleteTarget}
            onOffboard={setOffboardTarget}
          />
        )}
      </section>

      <ManpowerFormDrawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        initialValue={editing}
        submitting={saving}
        onSubmit={handleSave}
        placementId={placementId}
        placementName={placementName}
        jabatan={availableJabatan}
      />

      <ManpowerDetailDrawer
        open={Boolean(detail)}
        manpower={detail}
        onClose={() => setDetail(null)}
      />

      <ManpowerDeleteModal
        open={Boolean(deleteTarget)}
        password={password}
        loading={deleting}
        onPasswordChange={setPassword}
        onClose={() => {
          setDeleteTarget(null);
          setPassword("");
        }}
        onConfirm={handleDelete}
      />

      <ManpowerOffboardModal
        manpower={offboardTarget}
        password={offboardPassword}
        loading={offboarding}
        onPasswordChange={setOffboardPassword}
        onClose={() => { setOffboardTarget(null); setOffboardPassword(""); }}
        onConfirm={handleOffboard}
      />
    </div>
  );
}
