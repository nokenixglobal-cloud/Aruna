//=================================================================
// D:\aruna\apps\web\app\admin\system-security\permissions\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronRight, Plus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */
type ActionItem = {
  id: number;
  action: string;
  is_active: boolean;
};

type ChildFeature = {
  feature_key: string;
  label: string;
  actions: ActionItem[];
  children?: ChildFeature[];
};

type ParentGroup = {
  parent_key: string;
  parent_label: string;
  children: ChildFeature[];
};

export default function PermissionsPage() {
  const router = useRouter();
  const [groups, setGroups] = useState<ParentGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [openParent, setOpenParent] = useState<Record<string, boolean>>({});
  const [openFeature, setOpenFeature] = useState<Record<string, boolean>>({});
  const [openFormFeature, setOpenFormFeature] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [action, setAction] = useState("");

  /* ================= FETCH ================= */
  useEffect(() => {
    loadPermissions();
  }, []);
  const loadPermissions = async () => {
    try {
      const res = await axios.get("/admin/system-security/permissions/full");
      setGroups(res.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CRUD ================= */
  const createPermission = async (feature: string) => {
    const finalAction = action.trim().toLowerCase();
    if (!finalAction) return;
    await axios.post("/admin/system-security/permissions", {
      feature_key: feature,
      action: finalAction,
    });
    setAction("");
    setOpenFormFeature(null);
    loadPermissions();
  };
  const deletePermission = async () => {
    if (!deleteId) return;
    await axios.delete(`/admin/system-security/permissions/${deleteId}`);
    setDeleteId(null);
    loadPermissions();
  };
  const togglePermission = async (id: number, next: boolean) => {
    await axios.patch(`/admin/system-security/permissions/${id}`, {
      is_active: next,
    });
    loadPermissions();
  };

  /* ================= TREE RENDER ================= */

  const renderFeatures = (features: ChildFeature[], depth = 0) => {
    return features.map((child) => {
      const isOpen = Boolean(openFeature[child.feature_key]);
      const hasChildren = (child.children ?? []).length > 0;

      return (
        <div key={child.feature_key} className="space-y-2">
          {/* FEATURE HEADER */}
          <div
            onClick={() => {
              if (!hasChildren) return;
              setOpenFeature((prev) => ({
                ...prev,
                [child.feature_key]: !prev[child.feature_key],
              }));
            }}
            className="flex items-center gap-2 font-medium text-sm cursor-pointer select-none text-gray-700 dark:text-gray-300"
            style={{ paddingLeft: depth * 16 }}
          >
            {hasChildren && (
              isOpen
                ? <ChevronDown size={14} />
                : <ChevronRight size={14} />
            )}
            {child.label}
          </div>

          {/* ACTION LIST */}

          {(child.actions ?? []).map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 text-sm py-1"
              style={{ paddingLeft: depth * 16 + 18 }}
            >
              <RowActionMenu
                isActive={p.is_active}
                onToggle={() => togglePermission(p.id, !p.is_active)}
                onDelete={() => setDeleteId(p.id)}
              />
              <div className="flex-1">
                {child.feature_key}.
                <span className="text-indigo-600">
                  {p.action}
                </span>
              </div>
              <StatusPill active={p.is_active} />
            </div>
          ))}

          {/* ADD ACTION BUTTON */}
          {openFormFeature !== child.feature_key && (
            <div
              className="pt-2"
              style={{ paddingLeft: depth * 16 + 18 }}
            >

              <ActionButton
                size="sm"
                variant="secondary"
                icon={Plus}
                onClick={() => setOpenFormFeature(child.feature_key)}
              >
                Tambah Action
              </ActionButton>
            </div>
          )}

          {/* ADD ACTION FORM */}
          {openFormFeature === child.feature_key && (
            <div
              className="border-t pt-4 space-y-4"
              style={{ paddingLeft: depth * 16 + 18 }}
            >

              <TextInput
                label="Action"
                placeholder="read / create / update / delete"
                value={action}
                onChange={(value) =>
                  setAction(String(value).toLowerCase())
                }
              />
              <div className="flex gap-2">
                <ActionButton
                  variant="outline"
                  onClick={() => setOpenFormFeature(null)}
                >
                  Tutup
                </ActionButton>
                <ActionButton
                  variant="primary"
                  onClick={() => createPermission(child.feature_key)}
                >
                  Simpan Action
                </ActionButton>
              </div>
            </div>
          )}

          {/* RECURSIVE CHILDREN */}

          {isOpen && hasChildren && (
            <div className="space-y-3">
              {renderFeatures(child.children ?? [], depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  /* ================= UI ================= */

  return (
    <div className="w-full px-6 pb-24 space-y-8">

      <PageHeader
        title="Permission Registry"
        subtitle="Master feature & action permission sistem"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {loading && (
        <p className="text-sm text-gray-500">
          Memuat permission...
        </p>
      )}

      {!loading && groups.length === 0 && (
        <EmptyState
          title="Belum Ada Permission"
          description="Tambahkan permission untuk mengatur hak akses sistem."
        />
      )}

      <div className="space-y-6">
        {groups.map((group) => {
          const isOpen = Boolean(openParent[group.parent_key]);
          return (
            <GlassCard
              key={group.parent_key}
              className="space-y-4"
            >

              {/* PARENT HEADER */}
              <div
                onClick={() =>
                  setOpenParent((prev) => ({
                    ...prev,
                    [group.parent_key]:
                      !prev[group.parent_key],
                  }))
                }
                className="flex items-center gap-3 cursor-pointer select-none"
              >
                {isOpen
                  ? <ChevronDown size={18} />
                  : <ChevronRight size={18} />
                }

                <div>
                  <div className="font-semibold text-lg">
                    {group.parent_label}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {group.children.length} submenu
                  </div>
                </div>
              </div>

              {/* CHILDREN */}
              {isOpen && (
                <div className="pl-6 space-y-6 border-l border-gray-200 dark:border-slate-700">
                  {renderFeatures(group.children)}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
      {/* DELETE MODAL */}

      <BaseModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Konfirmasi Hapus Permission"
      >
        <div className="space-y-4">
          <p className="text-sm">
            Permission ini akan dihapus permanen.
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <ActionButton
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              onClick={deletePermission}
            >
              Hapus
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}