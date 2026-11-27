//===============================================================
// apps\web\app\admin\konfigurasi\permissions\PermissionsPage.tsx
//===============================================================

"use client";

import {
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import usePermissions from "./hooks/usePermissions";
import PermissionsStatistics from "./components/PermissionsStatistics";
import PermissionsTree from "./components/PermissionsTree";
import PermissionsEmpty from "./components/PermissionsEmpty";

export default function PermissionsPage() {
  const router = useRouter();

  const {
    loading,
    groups,
    form,
    formFeatureKey,
    openParent,
    openLevel,
    openFeature,
    statistics,
    updateField,
    openCreate,
    openEdit,
    toggleParent,
    toggleLevel,
    toggleFeature,
    savePermission,
    removePermission,
    handleToggle,
    closeForm,
  } = usePermissions();

  return (
    <AdminGuard>
      <div className="space-y-6">

        {/* ================= HEADER ================= */}

        <PageHeader
          title="Master Hak Akses"
          subtitle="Atur tindakan yang tersedia untuk setiap menu dan fitur."
          icon={ShieldCheck}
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

        {/* ================= STATISTICS ================= */}

        <PermissionsStatistics
          statistics={statistics}
        />

        {/* ================= CONTENT ================= */}

        {loading ? (

          <div
            className="
              rounded-3xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              p-16
              text-center
              text-[var(--text-soft)]
            "
          >
            Memuat master hak akses...
          </div>

        ) : groups.length === 0 ? (

          <PermissionsEmpty />

        ) : (

          <PermissionsTree
            groups={groups}
            openParent={openParent}
            openLevel={openLevel}            
            openFeature={openFeature}
            onToggleParent={toggleParent}
            onToggleLevel={toggleLevel}
            onToggleFeature={toggleFeature}
            onAdd={openCreate}
            onEdit={openEdit}
            onToggle={handleToggle}
            onDelete={removePermission}
            /* ================= FORM ================= */
            form={form}
            formFeatureKey={formFeatureKey}
            onChange={updateField}
            onSave={savePermission}
            onCancel={closeForm}
          />
        )}
      </div>
    </AdminGuard>
  );
}
