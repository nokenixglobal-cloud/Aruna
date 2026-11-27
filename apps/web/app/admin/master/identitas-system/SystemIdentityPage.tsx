// ============================================================
// apps/web/app/admin/master/identitas-system/SystemIdentityPage.tsx
// ============================================================

"use client";

import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import useSystemIdentity from "./hooks/useSystemIdentity";

import SystemIdentityHero from "./components/SystemIdentityHero";
import SystemContactCard from "./components/SystemContactCard";
import SystemSocialCard from "./components/SystemSocialCard";
import SystemLocationCard from "./components/SystemLocationCard";
import SystemIdentityForm from "./components/SystemIdentityForm";
import { getSystemInitials } from "./components/systemIdentityInitials";

export default function SystemIdentityPage() {
  const router = useRouter();
  const identity = useSystemIdentity();

  // ==========================================================
  // LOADING
  // ==========================================================

  if (identity.loading) {
    return (
      <EmptyState
        title="Memuat data identitas..."
      />
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="space-y-6 pb-24">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <PageHeader
        title="Identitas System"
        subtitle="Kelola identitas resmi platform, termasuk nama, logo, tagline, kontak, lokasi, dan media sosial."
        icon={<ShieldCheck size={28} />}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/master")}>
            Kembali
          </ActionButton>
        }
      />

      {/* ======================================================
          ERROR
      ====================================================== */}

      {identity.error && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-red-500/20
            bg-red-500/5
            px-4
            py-3
            text-sm
            text-red-500
          "
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0"
          />

          <span className="min-w-0 flex-1">
            {identity.error}
          </span>

          <button
            type="button"
            onClick={() =>
              identity.setError(null)
            }
            className="
              shrink-0
              rounded-lg
              p-1
              transition
              hover:bg-red-500/10
            "
            aria-label="Tutup pesan error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* ======================================================
          SUCCESS
      ====================================================== */}

      {identity.success && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-emerald-500/20
            bg-emerald-500/5
            px-4
            py-3
            text-sm
            text-emerald-600
          "
        >
          <CheckCircle2
            size={17}
            className="mt-0.5 shrink-0"
          />

          <span className="min-w-0 flex-1">
            {identity.success}
          </span>

          <button
            type="button"
            onClick={() =>
              identity.setSuccess(null)
            }
            className="
              shrink-0
              rounded-lg
              p-1
              transition
              hover:bg-emerald-500/10
            "
            aria-label="Tutup pesan berhasil"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* ======================================================
          EMPTY STATE
      ====================================================== */}

      {!identity.data ? (
        <GlassCard className="min-h-[420px]">
          <EmptyState
            title="Identitas System Belum Dibuat"
            description="Buat identitas system untuk menentukan nama platform, logo, tagline, kontak, lokasi, dan informasi resmi lainnya."
            icon={
              <span className="grid size-14 place-items-center rounded-2xl bg-[var(--primary)]/10 text-xl font-bold tracking-wide text-[var(--primary)]">
                {getSystemInitials(identity.form.name || identity.form.code || "Aruna")}
              </span>
            }
          />
        </GlassCard>
      ) : (
        <>
          {/* ==================================================
              HERO
          ================================================== */}

          <SystemIdentityHero
            data={identity.data}
          />

          {/* ==================================================
              CONTACT + SOCIAL
          ================================================== */}

          <div className="grid gap-6 lg:grid-cols-2">

            <SystemContactCard
              data={identity.data}
            />

            <SystemSocialCard
              data={identity.data}
            />

          </div>

          {/* ==================================================
              LOCATION
          ================================================== */}

          <SystemLocationCard
            data={identity.data}
          />
        </>
      )}

      {/* ======================================================
          EDIT FORM
      ====================================================== */}

      <StickyActionCard
        icon={<Pencil size={18} />}
        title="Identitas Sistem"
        description="Kelola nama resmi, logo, kontak, dan informasi platform."
        action={
          <ActionButton icon={Pencil} onClick={identity.openEditor}>
            {identity.data ? "Ubah Identitas" : "Buat Identitas Sistem"}
          </ActionButton>
        }
      />

      {identity.drawerOpen && (
        <SystemIdentityForm
          open={identity.drawerOpen}
          data={identity.data}
          form={identity.form}
          saving={identity.saving}
          error={identity.error}
          onClose={identity.closeEditor}
          onChange={identity.updateField}
          onSubmit={identity.handleSave}
        />
      )}

    </div>
  );
}
