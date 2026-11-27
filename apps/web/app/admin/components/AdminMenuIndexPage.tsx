"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import SettingsGroup from "@/components/ui/common/SettingsGroup";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { getIcon } from "@/constants/icons";
import type { SettingsMenuItem } from "@/components/ui/common/SettingsRow";
import AdminGuard from "../adminGuard";

interface SystemMenuNode {
  id: string;
  parent_id?: string | null;
  label: string;
  description?: string | null;
  route?: string | null;
  icon?: string | null;
  children?: SystemMenuNode[];
}

interface SettingsMenuGroup {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  items: SettingsMenuItem[];
}

interface AdminMenuIndexPageProps {
  baseRoute: string;
  title: string;
  subtitle: string;
  icon: string;
}

function normalizeRoute(route?: string | null) {
  return String(route ?? "").trim().replace(/\/+$/, "");
}

function buildGroups(tree: SystemMenuNode[], baseRoute: string, sectionTitle: string): SettingsMenuGroup[] {
  const groups = new Map<string, SettingsMenuGroup>();
  const routePrefix = `${normalizeRoute(baseRoute)}/`;

  const visit = (node: SystemMenuNode, parent?: SystemMenuNode) => {
    const route = normalizeRoute(node.route);
    if (route.startsWith(routePrefix)) {
      const groupId = parent?.id ?? `${baseRoute}-root`;
      let group = groups.get(groupId);
      if (!group) {
        group = {
          id: groupId,
          title: parent?.label?.trim() || "Menu",
          description: parent?.description?.trim() || `Menu yang tersedia di ${sectionTitle} sesuai hak akses role Anda.`,
          icon: getIcon(parent?.icon) ?? Settings,
          items: [],
        };
        groups.set(groupId, group);
      }

      if (!group.items.some((item) => item.href === route)) {
        group.items.push({
          title: node.label,
          description: node.description?.trim() || `Buka halaman ${node.label}.`,
          href: route,
          icon: getIcon(node.icon) ?? Settings,
        });
      }
    }

    for (const child of node.children ?? []) visit(child, node);
  };

  for (const node of tree) visit(node);
  return [...groups.values()].filter((group) => group.items.length > 0);
}

async function fetchSystemSidebar(): Promise<SystemMenuNode[]> {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");
  const response = await fetch(`${api}/menus/system-sidebar`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Menu gagal dimuat (HTTP ${response.status}).`);
  }
  return Array.isArray(payload) ? payload : [];
}

export default function AdminMenuIndexPage({ baseRoute, title, subtitle, icon }: AdminMenuIndexPageProps) {
  const [tree, setTree] = useState<SystemMenuNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMenus = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTree(await fetchSystemSidebar());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Menu gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadMenus(); }, [loadMenus]);

  const groups = buildGroups(tree, baseRoute, title);
  const moduleCount = groups.reduce((total, group) => total + group.items.length, 0);
  const HeaderIcon = groups[0]?.icon ?? getIcon(icon) ?? Settings;

  return (
    <AdminGuard>
      <div className="space-y-7">
        <PageHeader
          title={title}
          subtitle={subtitle}
          icon={HeaderIcon}
          actions={<ActionButton variant="outline" size="sm" icon={Settings} onClick={() => void loadMenus()} loading={loading}>Perbarui</ActionButton>}
        />

        {error ? (
          <EmptyState title="Daftar menu gagal dimuat" description={error} icon={<ShieldCheck size={28} />} actionLabel="Coba lagi" onAction={() => void loadMenus()} />
        ) : loading && tree.length === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => <div key={item} className="h-40 animate-pulse rounded-3xl bg-[var(--surface-soft)]" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SummaryCard icon={<Settings size={21} />} title="Menu dapat diakses" value={moduleCount} description="Mengikuti konfigurasi menu dan izin role aktif" tone="info" variant="glass" />
              <SummaryCard icon={<Layers size={21} />} title="Kelompok menu" value={groups.length} description="Mengikuti hierarki menu System" tone="success" variant="glass" />
            </div>

            {groups.length > 0 ? (
              <div className="space-y-5" aria-busy={loading}>
                {groups.map((group) => <SettingsGroup key={group.id} {...group} />)}
              </div>
            ) : (
              <EmptyState title="Tidak ada menu yang dapat diakses" description={`Role Anda belum memiliki izin Lihat pada menu di ${title}.`} icon={<ShieldCheck size={28} />} />
            )}
          </>
        )}
      </div>
    </AdminGuard>
  );
}
