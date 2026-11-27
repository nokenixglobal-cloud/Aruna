// =============================================================
// apps/web/app/admin/marketplace/supporters/SupportersPage.tsx
// =============================================================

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
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import useSupporters from "./hooks/useSupporters";

import SupportersTable from "./components/SupportersTable";
import SupporterForm from "./components/SupporterForm";

export default function SupportersPage() {
  const supporters = useSupporters();

  // -----------------------------------------------------------
  // AUTHENTICATION / INITIAL LOADING
  // -----------------------------------------------------------

  if (supporters.loading || supporters.authLoading) {
    return (
      <EmptyState
        title="Memeriksa akses dan memuat organisasi pendukung..."
      />
    );
  }

  // -----------------------------------------------------------
  // ACCESS DENIED
  // -----------------------------------------------------------

  if (
    supporters.accessDenied ||
    !supporters.currentAdmin
  ) {
    return (
      <div className="space-y-6 pb-12">
        <PageHeader
          title="Organisasi Pendukung"
          subtitle="Akses pengelolaan organisasi pendukung."
          icon={<Handshake size={28} />}
        />

        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-600"
        >
          <ShieldAlert
            size={22}
            className="mt-0.5 shrink-0"
          />

          <div className="space-y-1">
            <p className="font-semibold">
              Akses ditolak
            </p>

            <p>
              {supporters.currentAdmin
                ? "Akun admin Anda tidak terikat ke provinsi dan tidak memiliki role Super Admin."
                : "Identitas admin tidak ditemukan atau sesi telah berakhir. Silakan login kembali."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------
  // MAIN PAGE
  // -----------------------------------------------------------

  return (
    <div className="space-y-6 pb-32">
      <PageHeader
        title="Organisasi Pendukung"
        subtitle="Kelola organisasi pendukung marketplace, termasuk KADIN Indonesia dan KADIN tingkat provinsi."
        icon={<Handshake size={28} />}
      />

      {/* SUMMARY */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<Users size={20} />}
          title="Total Pendukung"
          value={supporters.items.length}
          description="Sesuai wilayah yang dipilih"
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={<CircleCheck size={20} />}
          title="Pendukung Aktif"
          value={supporters.items.filter((item) => item.is_active).length}
          description="Sedang ditampilkan"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<CircleX size={20} />}
          title="Pendukung Nonaktif"
          value={supporters.items.filter((item) => !item.is_active).length}
          description="Tidak sedang ditampilkan"
          tone="warning"
          variant="glass"
        />
      </div>

      {/* SUPPORTERS DATA */}

      <SupportersTable
        items={supporters.items}
        isSuperAdmin={supporters.isSuperAdmin}
        provinceFilter={supporters.provinceFilter}
        provinceOptions={supporters.provinceOptions}
        onProvinceFilterChange={supporters.setProvinceFilter}
        description={
          supporters.isSuperAdmin
            ? "Kelola organisasi pendukung tingkat provinsi maupun nasional."
            : "Kelola organisasi pendukung yang terkait dengan provinsi akun Anda."
        }
        onEdit={supporters.openEdit}
        onToggle={supporters.handleToggle}
        onDelete={supporters.handleDelete}
      />

      {/* CREATE SUPPORTER */}

      {supporters.currentAdmin &&
        !supporters.accessDenied && (
          <StickyActionCard
            icon={
              <Handshake
                size={16}
                strokeWidth={1.8}
              />
            }
            title="Kelola organisasi pendukung"
            description="Tambahkan dan kelola organisasi pendukung beserta informasi yang ditampilkan pada marketplace."
            action={
              <ActionButton
                icon={Plus}
                onClick={supporters.openCreate}
                size="sm"
                disabled={
                  supporters.saving ||
                  supporters.deleting ||
                  Boolean(supporters.togglingId)
                }
              >
                Tambah Pendukung
              </ActionButton>
            }
          />
        )}

      {/* SUPPORTER FORM */}

      <SupporterForm
        open={supporters.drawerOpen}
        data={supporters.selected}
        form={supporters.form}
        saving={supporters.saving}
        currentUserProvinceId={
          supporters.currentUserProvinceId
        }
        isSuperAdmin={supporters.isSuperAdmin}
        onClose={supporters.closeEditor}
        onChange={supporters.updateField}
        onSubmit={supporters.handleSave}
        onLogoFileChange={
          supporters.handleLogoFileChange
        }
      />

      <BaseModal
        open={Boolean(supporters.error || supporters.success)}
        onClose={() => {
          supporters.setError(null);
          supporters.setSuccess(null);
        }}
        title={supporters.error ? "Aksi gagal" : "Aksi berhasil"}
        subtitle="Hasil proses organisasi pendukung."
        icon={
          supporters.error
            ? <AlertCircle size={17} />
            : <CheckCircle2 size={17} />
        }
        size="sm"
        role={supporters.error ? "alertdialog" : "dialog"}
      >
        <div className="space-y-4">
          <p className={`rounded-2xl border p-4 text-sm ${supporters.error ? "border-red-500/20 bg-red-500/5 text-red-600" : "border-emerald-500/20 bg-emerald-500/5 text-emerald-600"}`}>
            {supporters.error || supporters.success}
          </p>

          <div className="flex justify-end border-t border-[var(--border-soft)] pt-4">
            <ActionButton
              onClick={() => {
                supporters.setError(null);
                supporters.setSuccess(null);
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
