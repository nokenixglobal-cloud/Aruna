//===================================================
// apps\web\app\admin\konfigurasi\roles\RolesPage.tsx
//===================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Layers3,
  Plus,
  Save,
  FolderPlus,
  X,
} from "lucide-react";

import AdminGuard from "../../adminGuard";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import Drawer from "@/components/Drawer";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";

import useRoles from "./hooks/useRoles";

import RoleForm from "./components/RoleForm";
import RoleScopeForm from "./components/RoleScopeForm";
import RolesTable from "./components/RolesTable";
import RolesEmpty from "./components/RolesEmpty";
import RolesStatistics from "./components/RolesStatistics";


/* ============================================================
   PAGE
============================================================ */

export default function RolesPage() {
  const router = useRouter();

  const {
    loading,

    scopeGroups,

    form,
    openForm,
    editingId,

    scopeForm,
    openScopeForm,
    editingScopeId,

    statistics,

    updateField,
    openCreate,
    closeForm,

    saveRole,
    openEdit,
    removeRole,
    toggleActive,

    updateScopeField,
    openCreateScope,
    openEditScope,
    closeScopeForm,
    saveScope,
    removeScope,
    toggleScopeActive,
  } = useRoles();


  /* ==========================================================
     HAS SCOPES
  ========================================================== */

  const hasScopes =
    scopeGroups.length > 0;


  /* ==========================================================
     SELECTED SCOPE
  ========================================================== */

  const selectedScope =
    scopeGroups.find(
      (group) =>
        group.scope.id ===
        form.scope_id,
    )?.scope ?? null;


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <AdminGuard>

      <div
        className="
          space-y-6
          pb-24
        "
      >

        {/* ====================================================
            PAGE HEADER
        ==================================================== */}

        <PageHeader
          title="Roles & Scope"
          subtitle="Kelola scope dan role berdasarkan ruang lingkup akses."
          icon={Layers3}
          actions={
            <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push("/admin/konfigurasi")}>
              Kembali
            </ActionButton>
          }
        />


        {/* ====================================================
            STATISTICS
        ==================================================== */}

        <RolesStatistics
          statistics={statistics}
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
              bg-white/60
              p-16
              text-center
              text-slate-500
              dark:border-white/10
              dark:bg-white/5
              dark:text-slate-400
            "
          >
            Memuat data scope dan role...
          </div>

        ) : !hasScopes ? (

          <RolesEmpty />

        ) : (

          <RolesTable
            groups={scopeGroups}
            onAddRole={openCreate}
            onEdit={openEdit}
            onToggle={toggleActive}
            onDelete={removeRole}
            onEditScope={openEditScope}
            onToggleScope={toggleScopeActive}
            onDeleteScope={removeScope}
          />

        )}


        <StickyActionCard
          icon={<FolderPlus size={18} />}
          title="Kelola Scope"
          description="Buat scope untuk mengelompokkan role berdasarkan ruang lingkup akses."
          action={
            <ActionButton icon={Plus} onClick={openCreateScope}>
              Tambah Scope
            </ActionButton>
          }
        />

        {/* ====================================================
            ROLE DRAWER
        ==================================================== */}

        <Drawer
          open={openForm}
          onClose={
            closeForm
          }

          title={editingId ? "Edit Role" : "Tambah Role"}

          description={
            editingId
              ? selectedScope
                ? `Anda sedang mengubah role pada scope ${selectedScope.name}.`
                : "Perbarui konfigurasi role."
              : selectedScope
                ? `Anda akan menambahkan role ke scope ${selectedScope.name}.`
                : "Pilih scope terlebih dahulu untuk menambahkan role."
          }

          size="md"

          closeOnOverlayClick
          closeOnEscape

          footer={

            <div className="grid grid-cols-2 gap-2">

              <ActionButton
                variant="outline"
                fullWidth
                onClick={
                  closeForm
                }
              >
                <X size={16} />
                Batal
              </ActionButton>


              <ActionButton
                variant="primary"
                fullWidth
                onClick={
                  saveRole
                }
                disabled={!form.name.trim() || !form.scope_id}
              >
                <Save size={16} />

                {editingId
                  ? "Simpan Perubahan"
                  : "Simpan Role"}
              </ActionButton>

            </div>
          }
        >

          <RoleForm
            form={form}
            scopeName={selectedScope?.name}
            onChange={
              updateField
            }
          />

        </Drawer>


        {/* ====================================================
            SCOPE DRAWER
        ==================================================== */}

        <Drawer
          open={openScopeForm}
          onClose={
            closeScopeForm
          }

          title={
            editingScopeId
              ? "Edit Scope"
              : "Tambah Scope"
          }

          description={
            editingScopeId
              ? "Perbarui konfigurasi scope."
              : "Buat scope baru untuk mengelompokkan role."
          }

          size="md"

          closeOnOverlayClick
          closeOnEscape

          footer={

            <div className="grid grid-cols-2 gap-2">

              <ActionButton
                variant="outline"
                fullWidth
                onClick={
                  closeScopeForm
                }
              >
                <X size={16} />
                Batal
              </ActionButton>


              <ActionButton
                variant="primary"
                fullWidth
                onClick={
                  saveScope
                }
              >
                <Save size={16} />

                {editingScopeId
                  ? "Simpan Perubahan"
                  : "Simpan Scope"}
              </ActionButton>

            </div>
          }
        >

          <RoleScopeForm
            form={scopeForm}
            editing={
              Boolean(
                editingScopeId,
              )
            }
            onChange={
              updateScopeField
            }
          />

        </Drawer>

      </div>

    </AdminGuard>
  );
}