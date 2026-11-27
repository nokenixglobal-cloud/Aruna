// ============================================================
// apps/web/app/admin/marketplace/sponsors/SponsorsPage.tsx
// ============================================================

"use client";

import {
  AlertCircle,
  CheckCircle2,
  CircleCheck,
  CircleX,
  Handshake,
  Plus,
  ShieldAlert,
  Users,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import EmptyState from "@/components/ui/common/EmptyState";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import useSponsors from "./hooks/useSponsors";

import SponsorsTable from "./components/SponsorsTable";
import SponsorForm from "./components/SponsorForm";

export default function SponsorsPage() {
  const sponsors = useSponsors();

  // ==========================================================
  // LOADING
  // ==========================================================

  if (sponsors.loading) {
    return <EmptyState title="Memuat data sponsor..." />;
  }

  // ==========================================================
  // ACCESS DENIED
  // ==========================================================

  if (sponsors.accessDenied) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Sponsor Marketplace"
          subtitle="Kelola sponsor marketplace berdasarkan cakupan wilayah."
          icon={<Handshake size={28} />}
        />

        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-4 text-sm text-amber-600">
          <ShieldAlert
            size={20}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Akses belum tersedia
            </p>

            <p className="mt-1 leading-6">
              Akun ini tidak memiliki provinsi yang terkait dan
              bukan Super Admin. Silakan periksa kembali akun
              administrator yang digunakan.
            </p>
          </div>
        </div>

        {sponsors.error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500">
            <AlertCircle
              size={17}
              className="mt-0.5 shrink-0"
            />
            <span>{sponsors.error}</span>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="space-y-6 pb-32">
      {/* HEADER */}

      <PageHeader
        title="Sponsor Marketplace"
        subtitle="Kelola sponsor marketplace berdasarkan cakupan provinsi, termasuk sponsor nasional, logo, informasi organisasi, dan status penayangan."
        icon={<Handshake size={28} />}
      />

      {/* SUMMARY */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<Users size={20} />}
          title="Total Sponsor"
          value={sponsors.items.length}
          description="Sesuai wilayah yang dipilih"
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={<CircleCheck size={20} />}
          title="Sponsor Aktif"
          value={sponsors.items.filter((item) => item.is_active).length}
          description="Sedang ditampilkan"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<CircleX size={20} />}
          title="Sponsor Nonaktif"
          value={sponsors.items.filter((item) => !item.is_active).length}
          description="Tidak sedang ditampilkan"
          tone="warning"
          variant="glass"
        />
      </div>

      {/* SPONSOR LIST */}

      <SponsorsTable
        items={sponsors.items}
        isSuperAdmin={sponsors.isSuperAdmin}
        provinceFilter={sponsors.provinceFilter}
        provinceOptions={sponsors.provinceOptions}
        onProvinceFilterChange={sponsors.setProvinceFilter}
        description={
          sponsors.isSuperAdmin
            ? "Kelola sponsor tingkat provinsi maupun sponsor nasional."
            : "Kelola sponsor yang terkait dengan provinsi akun Anda."
        }
        onEdit={sponsors.openEdit}
        onToggle={sponsors.handleToggle}
        onDelete={sponsors.handleDelete}
      />

      {/* STICKY ACTION */}

      <StickyActionCard
        icon={
          <Handshake
            size={16}
            strokeWidth={1.8}
          />
        }
        title="Kelola sponsor marketplace"
        description={
          sponsors.isSuperAdmin
            ? "Tambahkan sponsor untuk provinsi tertentu atau untuk cakupan nasional."
            : "Tambahkan sponsor untuk provinsi akun Anda."
        }
        action={
          <ActionButton
            icon={Plus}
            onClick={sponsors.openCreate}
            size="sm"
            disabled={
              sponsors.saving ||
              sponsors.deleting ||
              Boolean(sponsors.togglingId)
            }
          >
            Tambah Sponsor
          </ActionButton>
        }
      />

      {/* FORM */}

      <SponsorForm
        open={sponsors.drawerOpen}
        form={sponsors.form}
        saving={sponsors.saving}
        error={sponsors.error}
        isEditing={Boolean(sponsors.selected)}
        isSuperAdmin={sponsors.isSuperAdmin}
        currentUserProvinceId={sponsors.currentUserProvinceId}
        onClose={sponsors.closeEditor}
        onChange={sponsors.updateField}
        onSave={() => void sponsors.saveForm()}
        onLogoFileChange={sponsors.handleLogoFileChange}
      />

      <BaseModal
        open={Boolean(sponsors.error || sponsors.success)}
        onClose={() => {
          sponsors.setError(null);
          sponsors.setSuccess(null);
        }}
        title={sponsors.error ? "Aksi gagal" : "Aksi berhasil"}
        subtitle="Hasil proses sponsor."
        icon={
          sponsors.error
            ? <AlertCircle size={17} />
            : <CheckCircle2 size={17} />
        }
        size="sm"
        role={sponsors.error ? "alertdialog" : "dialog"}
      >
        <div className="space-y-4">
          <p className={`rounded-2xl border p-4 text-sm ${sponsors.error ? "border-red-500/20 bg-red-500/5 text-red-600" : "border-emerald-500/20 bg-emerald-500/5 text-emerald-600"}`}>
            {sponsors.error || sponsors.success}
          </p>

          <div className="flex justify-end border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              onClick={() => {
                sponsors.setError(null);
                sponsors.setSuccess(null);
              }}
            >
              Tutup
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
