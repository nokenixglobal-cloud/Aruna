//========================================================================================
//apps\web\app\admin\konfigurasi\role-permissions\components\RolePermissionSummaryList.tsx
//========================================================================================
"use client";

import { ArrowRight, Layers3, Shield, Users } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchInput from "@/components/ui/forms/SearchInput";
import type { RolePermissionSummary } from "../types/rolePermissions.types";

type Props = {
  roles: RolePermissionSummary[];
  search: string;
  onSearchChange: (value: string) => void;
  onSelectRole: (role: RolePermissionSummary) => void;
};

type ScopeGroup = {
  key: string;
  name: string;
  description: string | null;
  roles: RolePermissionSummary[];
};

function groupRolesByScope(roles: RolePermissionSummary[]) {
  const groups = new Map<string, ScopeGroup>();

  for (const role of roles) {
    const name = role.scope?.trim();
    const key = role.scope_id ? `id:${role.scope_id}` : name ? `name:${name.toLowerCase()}` : "unscoped";
    const group = groups.get(key);

    if (group) {
      group.roles.push(role);
    } else {
      groups.set(key, {
        key,
        name: name || (role.scope_id ? "Scope Tidak Dikenal" : "Tanpa Scope"),
        description: role.scope_description?.trim() || null,
        roles: [role],
      });
    }
  }

  return [...groups.values()].sort((first, second) => {
    if (first.key === "unscoped") return 1;
    if (second.key === "unscoped") return -1;
    return first.name.localeCompare(second.name, "id");
  });
}

export default function RolePermissionSummaryList({ roles, search, onSearchChange, onSelectRole }: Props) {
  const groups = groupRolesByScope(roles);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <SectionTitle
          className="!mb-0"
          divider={false}
          icon={<Users size={21} className="mt-0.5 text-[var(--primary)]" />}
          title="Daftar Role"
          subtitle="Pilih role untuk meninjau dan mengubah hak aksesnya."
        />
        <div className="w-full shrink-0 md:w-64">
          <SearchInput aria-label="Cari role" placeholder="Cari role..." value={search} onChange={onSearchChange} clearable />
        </div>
      </div>

      {groups.length ? groups.map((group) => (
        <section key={group.key} className="space-y-3">
          <div className="flex w-full min-w-0 items-start gap-3">
            <Layers3 size={21} className="mt-0.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold tracking-tight text-[var(--fg)]">{group.name}</h2>
              <p className="w-full text-sm leading-6 text-[var(--text-soft)]">
                {group.description || (group.key === "unscoped" ? "Role yang belum memiliki scope." : `Role dalam cakupan ${group.name}.`)}
              </p>
            </div>
          </div>
          <GlassCard className="!p-0">
            <ul className="divide-y divide-[var(--border-soft)]">
              {group.roles.map((role) => (
                <li key={role.role_id}>
                  <button
                    type="button"
                    onClick={() => onSelectRole(role)}
                    className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 text-left transition-colors hover:bg-[var(--brand-primary-soft)]/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--primary)] sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_8rem_8rem_auto]"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]">
                      <Shield size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="break-words text-sm font-semibold text-[var(--fg)]">{role.role_name}</span>
                        {!role.is_active && <StatusPill label="Nonaktif" color="gray" variant="outline" size="xs" />}
                      </span>
                      {(role.description || role.level) && (
                        <span className="mt-1 block text-xs leading-5 text-[var(--text-soft)]">
                          {role.description || role.level}
                        </span>
                      )}
                    </span>
                    <span className="col-start-2 row-start-2 text-xs text-[var(--text-soft)] lg:col-start-3 lg:row-start-1">
                      <strong className="font-semibold tabular-nums text-[var(--fg)]">{role.assigned_permissions}/{role.total_permissions}</strong> hak akses
                    </span>
                    <span className="col-start-2 row-start-3 text-xs text-[var(--text-soft)] lg:col-start-4 lg:row-start-1">
                      <strong className="font-semibold tabular-nums text-[var(--fg)]">{role.configured_features}/{role.total_features}</strong> fitur
                    </span>
                    <span className="col-start-3 row-start-1 flex items-center gap-2 text-xs font-semibold text-[var(--primary)] lg:col-start-5">
                      <span className="hidden sm:inline">Atur Akses</span>
                      <ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>
        </section>
      )) : (
        <GlassCard className="p-6">
          <EmptyState
            title={search.trim() ? "Role tidak ditemukan" : "Belum Ada Role"}
            description={search.trim() ? "Coba kata kunci yang berbeda." : "Role yang terdaftar akan muncul di sini."}
          />
        </GlassCard>
      )}
    </div>
  );
}
