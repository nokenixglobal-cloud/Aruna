//======================================================================
// D:\aruna\apps\web\app\admin\system-security\role-permissions\page.tsx
//======================================================================

"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import SelectPremium from "@/components/ui/forms/SelectPremium";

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
};

type ParentGroup = {
  parent_key: string;
  parent_label: string;
  children: ChildFeature[];
};

export default function RolePermissionsPage() {
  const router = useRouter();

  const [roles, setRoles] = useState<any[]>([]);
  const [groups, setGroups] = useState<ParentGroup[]>([]);
  const [assigned, setAssigned] = useState<number[]>([]);
  const [selectedRole, setSelectedRole] = useState("");

  const [openParent, setOpenParent] = useState<Record<string, boolean>>({});

  /* ================= INITIAL LOAD ================= */
  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (selectedRole) loadAssigned();
  }, [selectedRole]);

  const loadInitial = async () => {
    const [r, p] = await Promise.all([
      axios.get("/admin/system-security/roles"),
      axios.get("/admin/system-security/permissions/full"),
    ]);

    setRoles(r.data ?? []);
    setGroups(p.data ?? []);
  };

  const loadAssigned = async () => {
    const res = await axios.get(
      `/admin/system-security/role-permissions`,
      { params: { role_id: selectedRole } }
    );

    setAssigned(
      res.data?.map((x: any) => Number(x.permission_id)) ?? []
    );
  };

  /* ================= TOGGLE ================= */
  const togglePermission = async (permissionId: number) => {
    const isAssigned = assigned.includes(permissionId);

    if (isAssigned) {
      await axios.delete(
        `/admin/system-security/role-permissions`,
        {
          data: {
            role_id: selectedRole,
            permission_id: permissionId,
          },
        }
      );
      setAssigned((prev) =>
        prev.filter((id) => id !== permissionId)
      );
    } else {
      await axios.post(
        "/admin/system-security/role-permissions",
        {
          role_id: selectedRole,
          permission_id: permissionId,
        }
      );
      setAssigned((prev) => [...prev, permissionId]);
    }
  };

// ================= PARENT CHECK LOGIC =================
const getAllPermissionIds = (group: ParentGroup) => {
  return group.children.flatMap((child) =>
    child.actions.map((a) => a.id)
  );
};

const isParentChecked = (group: ParentGroup) => {
  const allIds = getAllPermissionIds(group);
  return allIds.length > 0 && allIds.every((id) => assigned.includes(id));
};

const isParentIndeterminate = (group: ParentGroup) => {
  const allIds = getAllPermissionIds(group);
  const checkedCount = allIds.filter((id) =>
    assigned.includes(id)
  ).length;

  return checkedCount > 0 && checkedCount < allIds.length;
};

const toggleParent = async (group: ParentGroup) => {
  const allIds = getAllPermissionIds(group);
  const allChecked = isParentChecked(group);

  for (const id of allIds) {
    const alreadyAssigned = assigned.includes(id);

    if (allChecked && alreadyAssigned) {
      await axios.delete(
        `/admin/system-security/role-permissions`,
        {
          data: {
            role_id: selectedRole,
            permission_id: id,
          },
        }
      );
    }

    if (!allChecked && !alreadyAssigned) {
      await axios.post(
        "/admin/system-security/role-permissions",
        {
          role_id: selectedRole,
          permission_id: id,
        }
      );
    }
  }

  loadAssigned();
};  
  /* ================= UI ================= */
  return (
    <div className="w-full px-6 pb-24 space-y-8">

      <PageHeader
        title="Role Permissions Mapping"
        subtitle="Pengaturan relasi antara Role dan Permission sistem"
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

      <GlassCard className="space-y-6">

        {/* SELECT ROLE */}
        <SelectPremium
          label="Pilih Role"
          placeholder="Pilih Role..."
          value={selectedRole}
          onChange={(val: string) => setSelectedRole(val)}
          options={roles.map((r) => ({
            label: r.name,
            value: r.id,
          }))}
        />

        {!selectedRole ? (
          <EmptyState
            title="Belum Memilih Role"
            description="Silakan pilih role terlebih dahulu."
          />
        ) : groups.length === 0 ? (
          <EmptyState
            title="Belum Ada Permission"
            description="Permission belum tersedia."
          />
        ) : (
          <div className="space-y-6">

            {groups.map((group) => {
              const isOpen =
                openParent[group.parent_key] ?? true;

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
           
                    {isOpen ? (
                      <ChevronDown size={18} />
                    ) : (
                      <ChevronRight size={18} />
                    )}

                  <CheckboxFilterItem
                    label={group.parent_label}
                    description={`${group.children.length} submenu`}
                    checked={isParentChecked(group)}
                    indeterminate={isParentIndeterminate(group)}
                    onChange={() => toggleParent(group)}
                    variant="soft"
                    size="md"
                  />
                  </div>

                  {/* CHILDREN */}
                  {isOpen && (
                  <div className="pl-6 border-l border-gray-200 dark:border-slate-700 
                                  grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

                      {group.children.map((child) => (
                        <div
                          key={child.feature_key}
                          className="space-y-2"
                        >
                          <div className="font-medium text-sm text-gray-700 dark:text-gray-300">
                            {child.label}
                          </div>

                          {child.actions.map((p) => {
                            const isChecked =
                              assigned.includes(p.id);

                            return (
                              <CheckboxFilterItem
                                key={p.id}
                                label={
                                  <>
                                    {child.feature_key}.
                                    <span className="text-indigo-600">
                                      {p.action}
                                    </span>
                                  </>
                                }
                                checked={isChecked}
                                onChange={() =>
                                  togglePermission(p.id)
                                }
                              />
                            );
                          })}
                        </div>
                      ))}

                    </div>
                  )}

                </GlassCard>
              );
            })}

          </div>
        )}

      </GlassCard>
    </div>
  );
}