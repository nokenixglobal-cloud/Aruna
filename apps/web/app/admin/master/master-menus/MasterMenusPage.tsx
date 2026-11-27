//======================================================
// apps\web\app\admin\master\master-menus\MasterMenusPage.tsx
//======================================================

"use client";

import { useMemo, useState, type ReactNode } from "react";

import {
  ArrowLeft,
  Plus,
  FolderTree,
  Layers3,
  CircleAlert,
  CheckCircle2,
  Power,
  Save,
  Trash2,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";

import EmptyState from "./components/EmptyState";
import LevelForm from "./components/LevelForm";
import LevelCard from "./components/LevelCard";
import MasterMenuActionDialog from "./components/MasterMenuActionDialog";

import useMasterLevels from "./hooks/useMasterLevels";
import useMasterMenus from "./hooks/useMasterMenus";

type ActionConfirmation = {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  icon: ReactNode;
  execute: () => Promise<void>;
};

type ActionDialogState =
  | ({ kind: "confirm" } & ActionConfirmation)
  | { kind: "error"; title: string; description: string; icon: ReactNode };

function getActionErrorMessage(error: unknown) {
  if (error && typeof error === "object") {
    const axiosError = error as { response?: { data?: { message?: unknown } }; message?: string };
    const message = axiosError.response?.data?.message ?? axiosError.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message.trim()) return message;
  }
  return "Terjadi kendala saat memproses perubahan. Silakan coba lagi.";
}

/* =====================================================
   PAGE
===================================================== */

export default function MasterMenusPage() {

  const router =
    useRouter();

  /* =====================================================
     HOOK
  ===================================================== */

  const levels =
    useMasterLevels();

  const menus =
    useMasterMenus();

  const [actionDialog, setActionDialog] = useState<ActionDialogState | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const askForConfirmation = (confirmation: ActionConfirmation) => {
    setActionDialog({ kind: "confirm", ...confirmation });
  };

  const closeActionDialog = () => {
    if (!actionLoading) setActionDialog(null);
  };

  const executeConfirmedAction = async () => {
    if (actionDialog?.kind !== "confirm") return;
    setActionLoading(true);
    try {
      await actionDialog.execute();
      setActionDialog(null);
    } catch (error) {
      setActionDialog({
        kind: "error",
        title: "Aksi gagal",
        description: getActionErrorMessage(error),
        icon: <CircleAlert size={19} />,
      });
    } finally {
      setActionLoading(false);
    }
  };

  const confirmLevelSave = () => {
    const levelName = levels.form.name.trim() || `Level ${levels.form.level}`;
    askForConfirmation({
      title: "Simpan Level Menu?",
      description: `Level “${levelName}” akan ditambahkan ke struktur Master Menu.`,
      confirmLabel: "Simpan Level",
      icon: <Save size={19} />,
      execute: levels.submit,
    });
  };

  const confirmMenuSave = () => {
    const isEditing = Boolean(menus.editMenu);
    const menuName = menus.form.label.trim() || "Menu baru";
    askForConfirmation({
      title: isEditing ? "Simpan Perubahan Menu?" : "Tambah Menu?",
      description: isEditing
        ? `Perubahan pada menu “${menuName}” akan diterapkan.`
        : `Menu “${menuName}” akan ditambahkan ke struktur navigasi.`,
      confirmLabel: isEditing ? "Simpan Perubahan" : "Tambah Menu",
      icon: <Save size={19} />,
      execute: menus.submit,
    });
  };

  const confirmMenuDelete = (id: string) => {
    const menu = menus.menus.find((item) => item.id === id);
    const childCount = menus.menus.filter((item) => item.parent_id === id).length;
    askForConfirmation({
      title: "Hapus Menu?",
      description: childCount > 0
        ? `Menu “${menu?.label ?? "ini"}” memiliki ${childCount} child menu. Penghapusan bersifat permanen; periksa keterkaitan child menu sebelum melanjutkan.`
        : `Menu “${menu?.label ?? "ini"}” akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: "Hapus Menu",
      danger: true,
      icon: <Trash2 size={19} />,
      execute: () => menus.remove(id),
    });
  };

  const confirmMenuToggle = (id: string, active: boolean) => {
    const menu = menus.menus.find((item) => item.id === id);
    const menuName = menu?.label ?? "menu ini";
    askForConfirmation({
      title: active ? "Aktifkan Menu?" : "Nonaktifkan Menu?",
      description: active
        ? `Menu “${menuName}” akan diaktifkan dan dapat ditampilkan sesuai pengaturan navigasi.`
        : `Menu “${menuName}” akan dinonaktifkan dan tidak tersedia untuk navigasi selama statusnya nonaktif.`,
      confirmLabel: active ? "Aktifkan Menu" : "Nonaktifkan Menu",
      danger: !active,
      icon: <Power size={19} />,
      execute: () => menus.toggle(id, active),
    });
  };

  const confirmLevelDelete = (levelNumber: number, levelName: string) => {
    askForConfirmation({
      title: "Hapus Level Menu?",
      description: `Level “${levelName}” akan dihapus permanen. Pastikan tidak ada menu yang masih bergantung pada level ini.`,
      confirmLabel: "Hapus Level",
      danger: true,
      icon: <Trash2 size={19} />,
      execute: () => levels.remove(levelNumber),
    });
  };

  const actionDialogElement = (
    <MasterMenuActionDialog
      open={Boolean(actionDialog)}
      title={actionDialog?.title ?? "Konfirmasi"}
      description={actionDialog?.description ?? ""}
      icon={actionDialog?.icon ?? <Save size={19} />}
      confirmLabel={actionDialog?.kind === "confirm" ? actionDialog.confirmLabel : "Tutup"}
      danger={actionDialog?.kind === "confirm" ? actionDialog.danger : false}
      error={actionDialog?.kind === "error"}
      loading={actionLoading}
      onClose={closeActionDialog}
      onConfirm={actionDialog?.kind === "confirm" ? () => { void executeConfirmedAction(); } : () => setActionDialog(null)}
    />
  );

  /* =====================================================
     SORT LEVEL
  ===================================================== */

  const sortedLevels =
    useMemo(
      () =>
        [...levels.levels].sort(
          (a, b) =>
            a.level -
            b.level,
        ),
      [
        levels.levels,
      ],
    );

  /* =====================================================
     STATS
  ===================================================== */

  const totalMenus =
    menus.menus.length;

  const totalLevels =
    levels.levels.length;

  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div
      className="
        px-2
        pb-24
        space-y-6
      "
    >

      <PageHeader
        title="Master Menu"
        subtitle="Kelola seluruh struktur Master Menu sistem."
        icon={FolderTree}
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard icon={<Layers3 size={21} />} title="Total Level Menu" value={totalLevels} description="Level dalam struktur menu" />
        <SummaryCard icon={<FolderTree size={21} />} title="Total Master Menu" value={totalMenus} description="Seluruh menu yang terdaftar" />
        <SummaryCard icon={<CheckCircle2 size={21} />} title="Menu Aktif" value={menus.menus.filter((menu) => menu.is_active).length} description="Menu yang berstatus aktif" tone="success" />
      </div>

      {!levels.loading && totalLevels === 0 && <EmptyState />}

      {/* =================================================
          LEVEL LIST
      ================================================= */}

      <div
        className="
          space-y-6
        "
      >

        {sortedLevels.map(
          (level) => (

            <LevelCard
              key={
                level.id
              }

              level={
                level
              }

              menus={
                menus.menus
              }

              openForm={
                menus.openForm ===
                level.level
              }

              formMenuId={
                menus.formMenuId
              }

              parentMenu={
                menus.parentMenu
              }

              form={
                menus.form
              }

              loading={
                menus.loading
              }

              onChange={
                menus.updateField
              }

              onSubmit={
                confirmMenuSave
              }

              onCancel={
                menus.closeForm
              }

              onCreate={() =>
                menus.openCreate(
                  level,
                )
              }

              onDeleteLevel={() => confirmLevelDelete(level.level, level.name)}

              onAddChild={(menu) =>
                menus.openCreate(
                  level,
                  menu,
                )
              }

              onEdit={(menu) =>
                menus.openEdit(
                  menu,
                  level,
                )
              }

              onDelete={
                confirmMenuDelete
              }

              onToggle={confirmMenuToggle}
            />

          ),
        )}

      </div>

      {/* =================================================
          FOOTER
      ================================================= */}

      <StickyActionCard
        className="w-full"
        icon={<Layers3 size={18} />}
        title="Tambah Menu Level"
        description="Tambahkan level menu baru untuk membentuk struktur navigasi sistem."
        action={
          <ActionButton icon={Plus} disabled={levels.loading || levels.openForm} onClick={levels.openCreate}>
            Tambah Menu Level
          </ActionButton>
        }
      />

      {levels.openForm && !actionDialog && (
        <LevelForm
          form={levels.form}
          loading={levels.loading}
          onChange={levels.updateField}
          onSubmit={confirmLevelSave}
          onCancel={levels.closeForm}
        />
      )}

      {actionDialogElement}

    </div>

  );
}
