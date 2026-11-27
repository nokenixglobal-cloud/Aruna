//======================================================================
// apps\web\app\dashboard\(company)\pengaturan\team-access\page.tsx
//======================================================================

"use client";

import { useState } from 'react';

import PageHeader from "@/components/ui/common/PageHeader";

import TeamAccessList from "./components/TeamAccessList";
import TeamAccessDrawer from "./components/TeamAccessDrawer";

import { useTeamAccess } from "./hooks/useTeamAccess";

import type {
  CreateTeamAccessPayload,
  TeamAccessGroup,
  TeamAccessMember,
  UpdateTeamAccessPayload,
} from "./types/teamAccess";


/* ============================================================
   PAGE
============================================================ */

export default function TeamAccessPage() {
  const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);

  const {
    groups,
    loading,
    error,

    drawerOpen,
    drawerMode,
    drawerTarget,
    drawerMenus,
    drawerUnitMenus,
    companyRoles,

    openCreateDrawer,
    openEditDrawer,
    closeDrawer,

    createAccess,
    updateAccess,

    removeAccess,
    toggleActive,

    refresh,
  } = useTeamAccess();


  /* ============================================================
     CREATE ACCESS
  ============================================================ */

  const handleCreateAccess = (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => {

    void openCreateDrawer(
      member,
      group,
    );

  };


  /* ============================================================
     EDIT ACCESS
  ============================================================ */

  const handleEditAccess = (
    member: TeamAccessMember,
    group: TeamAccessGroup,
  ) => {

    void openEditDrawer(
      member,
      group,
    );

  };


  /* ============================================================
     REMOVE ACCESS
  ============================================================ */

  const handleRemoveAccess = async (
    member: TeamAccessMember,
  ) => {

    if (!member.user_id) {
      return;
    }

    const confirmed =
      window.confirm(
        `Yakin ingin mencabut akses ${member.nama}?`,
      );

    if (!confirmed) {
      return;
    }

    await removeAccess(
      member.user_id,
    );

  };


  /* ============================================================
     TOGGLE ACTIVE
  ============================================================ */

  const handleToggleActive = async (
    member: TeamAccessMember,
  ) => {

    if (!member.user_id) {
      return;
    }

    await toggleActive(
      member.user_id,
    );

  };


  /* ============================================================
     DRAWER SUBMIT
  ============================================================ */

  const handleDrawerSubmit = async (
    payload:
      | CreateTeamAccessPayload
      | UpdateTeamAccessPayload,
  ) => {

    if (drawerMode === "create") {
      const submitted = await createAccess(
        payload as CreateTeamAccessPayload,
      );
      if (submitted) setSubmissionNotice(submitted.approval_required === false
        ? 'Akses karyawan berhasil diterapkan langsung karena approval untuk menu ini tidak diaktifkan.'
        : 'Permintaan pemberian akses dikirim ke Approval Center. Role dan izin baru berlaku setelah disetujui.');
      return;
    }

    const submitted = await updateAccess(
      payload as UpdateTeamAccessPayload,
    );
    if (submitted) setSubmissionNotice(submitted.approval_required === false
      ? 'Perubahan akses karyawan berhasil diterapkan langsung karena approval untuk menu ini tidak diaktifkan.'
      : 'Permintaan perubahan akses dikirim ke Approval Center. Perubahan berlaku setelah disetujui.');

  };


  /* ============================================================
     REFRESH
  ============================================================ */

  const handleRefresh = () => {
    void refresh();
  };


  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div
      className="
        px-3
        pb-28
        pt-6
        sm:px-4
        sm:pt-8
        lg:px-6
        lg:pt-10
      "
    >

      {submissionNotice && (
        <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <div className="flex items-start justify-between gap-3">
            <span>{submissionNotice}</span>
            <button type="button" className="font-semibold" onClick={() => setSubmissionNotice(null)} aria-label="Tutup pemberitahuan">Tutup</button>
          </div>
        </div>
      )}

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div
        className="
          mb-4
          sm:mb-8
        "
      >
        <PageHeader
          title="Pengguna & Akses"
          subtitle="Kelola akun anggota, role, jabatan, dan izin menu company maupun unit."
        />
      </div>


      {/* ======================================================
          GLOBAL ERROR
      ====================================================== */}

      {error.list && (

        <div
          role="alert"
          className="
            mb-4
            rounded-2xl
            border
            border-[var(--danger)]/20
            bg-[color-mix(in_srgb,var(--danger)_5%,transparent)]
            px-4
            py-3
            text-sm
            text-[var(--danger)]
            sm:mb-6
          "
        >
          {error.list}
        </div>

      )}


      {/* ======================================================
          TEAM ACCESS LIST
      ====================================================== */}

      <TeamAccessList
        groups={groups}
        loading={loading.list}
        error={error.list}
        onRefresh={handleRefresh}
        onCreateAccess={
          handleCreateAccess
        }
        onEditAccess={
          handleEditAccess
        }
        onRemoveAccess={
          handleRemoveAccess
        }
        onToggleActive={
          handleToggleActive
        }
      />


      {/* ======================================================
          ACCESS DRAWER
      ====================================================== */}

      <TeamAccessDrawer
        open={drawerOpen}
        mode={drawerMode}
        target={drawerTarget}
        menus={drawerMenus}
        unitGroups={drawerUnitMenus}
        companyRoles={companyRoles}

        loading={
          loading.menu ||
          loading.submit
        }

        rolesLoading={
          loading.roles
        }

        menusLoading={
          loading.menu
        }

        onClose={
          closeDrawer
        }

        onSubmit={
          handleDrawerSubmit
        }
      />

    </div>
  );
}
