//======================================================================
// apps/web/app/admin/users/UsersPage.tsx
//======================================================================

"use client";

import {
  Users,
  Power,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";

import { useRouter } from "next/navigation";

import AdminGuard from "../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import UsersToolbar from "./components/UsersToolbar";
import UsersStatistics from "./components/UsersStatistics";
import UsersTable from "./components/UsersTable";
import UsersEmpty from "./components/UsersEmpty";

import useUsers from "./hooks/useUsers";
import type { UserRow } from "./types/users.types";

export default function UsersPage() {
  const router = useRouter();
  const [pendingToggle, setPendingToggle] = useState<UserRow | null>(null);
  const [savingToggle, setSavingToggle] = useState(false);
  const [toggleError, setToggleError] = useState("");

  const {
    loading,
    loadError,
    users,
    filteredUsers,
    filter,
    statistics,
    kabupatenOptions,

    setSearch,
    setRole,
    setStatus,
    setKabupaten,

    handleToggleUser,
  } = useUsers();

  const confirmToggle = async () => {
    if (!pendingToggle) return;
    setSavingToggle(true);
    setToggleError("");
    const success = await handleToggleUser(pendingToggle.id, pendingToggle.status_aktif === 1);
    setSavingToggle(false);
    if (success) setPendingToggle(null);
    else setToggleError("Status pengguna belum berhasil diperbarui. Coba lagi.");
  };

  return (
    <AdminGuard>
      <div className="space-y-8">

        {/* ====================================================
            PAGE HEADER
        ==================================================== */}

        <PageHeader
          title="Data"
          highlight="Users"
          subtitle="Kelola seluruh pengguna sistem, role, wilayah, dan status akun."
          icon={Users}
        />

        {/* ====================================================
            STATISTICS
        ==================================================== */}

        <UsersStatistics
          statistics={statistics}
        />

        {/* ====================================================
            FILTER
        ==================================================== */}

        <UsersToolbar
          search={filter.search}
          role={filter.role}
          status={filter.status}
          kabupaten={filter.kabupaten}
          kabupatenOptions={kabupatenOptions}

          onSearchChange={setSearch}
          onRoleChange={setRole}
          onStatusChange={setStatus}
          onKabupatenChange={setKabupaten}
        />

        {/* ====================================================
            CONTENT
        ==================================================== */}

        {loading ? (
          <div
            className="
              rounded-3xl
              border
              border-slate-200
              dark:border-white/10
              bg-white/60
              dark:bg-white/5
              p-16
              text-center
              text-slate-500
              dark:text-slate-400
            "
          >
            Memuat data user...
          </div>
        ) : loadError ? (
          <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Data pengguna gagal dimuat</p>
              <p className="mt-1 text-sm">{loadError}</p>
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <UsersEmpty
            search={filter.search}
            role={filter.role}
            status={filter.status}
            kabupaten={filter.kabupaten?.id}
          />
        ) : (
          <UsersTable
            data={filteredUsers}

            onDetail={(id) =>
              router.push(`/admin/users/${id}`)
            }

            onToggle={(id) => {
              const user = users.find((item) => item.id === id);
              if (user) {
                setToggleError("");
                setPendingToggle(user);
              }
            }}
          />
        )}

      </div>
      <BaseModal
        open={Boolean(pendingToggle)}
        onClose={() => !savingToggle && setPendingToggle(null)}
        title={pendingToggle?.status_aktif === 1 ? "Nonaktifkan User" : "Aktifkan User"}
        subtitle="Konfirmasi perubahan status akun"
        icon={<Power size={18} />}
        size="sm"
        role="alertdialog"
        closeOnOverlay={!savingToggle}
        closeOnEsc={!savingToggle}
        footer={(
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ActionButton variant="outline" disabled={savingToggle} onClick={() => setPendingToggle(null)} className="w-full sm:w-auto sm:min-w-28">
              Batal
            </ActionButton>
            <ActionButton variant="primary" loading={savingToggle} disabled={savingToggle} onClick={confirmToggle} className="w-full sm:w-auto sm:min-w-32">
              {savingToggle ? "Menyimpan..." : "Ya, Lanjutkan"}
            </ActionButton>
          </div>
        )}
      >
        <p className="text-sm leading-6 text-[var(--text-soft)]">
          {pendingToggle?.status_aktif === 1
            ? <>Akun <strong className="text-[var(--fg)]">{pendingToggle?.nama}</strong> akan dinonaktifkan dan tidak dapat digunakan sementara.</>
            : <>Akun <strong className="text-[var(--fg)]">{pendingToggle?.nama}</strong> akan diaktifkan kembali.</>}
        </p>
        {toggleError && <p role="alert" className="mt-3 text-sm text-red-600">{toggleError}</p>}
      </BaseModal>
    </AdminGuard>
  );
}
