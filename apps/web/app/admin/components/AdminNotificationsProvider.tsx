"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { playAdminNotificationSound, type AdminNotificationSoundType } from "./admin-notification-sound";

export type AdminNotificationCategory =
  | "approval"
  | "unit_usaha"
  | "tenant_seller"
  | "tenant_company"
  | "company_addon"
  | "billing_due"
  | "payment_received";

export type AdminNotification = {
  id: string;
  category: AdminNotificationCategory;
  href: string;
  title: string;
  description?: string | null;
  created_at?: string | null;
};

type AdminNotificationsContextValue = {
  notifications: AdminNotification[];
  counts: Record<AdminNotificationCategory, number>;
  totalCount: number;
  markAsViewed: (id: string) => Promise<void>;
};

const EMPTY_COUNTS: Record<AdminNotificationCategory, number> = {
  approval: 0,
  unit_usaha: 0,
  tenant_seller: 0,
  tenant_company: 0,
  company_addon: 0,
  billing_due: 0,
  payment_received: 0,
};

const EMPTY_NOTIFICATIONS: AdminNotificationsContextValue = {
  notifications: [],
  counts: EMPTY_COUNTS,
  totalCount: 0,
  markAsViewed: async () => undefined,
};

const AdminNotificationsContext = createContext(EMPTY_NOTIFICATIONS);
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function normalizeRoute(route: unknown) {
  return String(route || "").trim().replace(/\/+$/, "");
}

function collectRoutes(menus: unknown): Set<string> {
  const routes = new Set<string>();
  const visit = (items: unknown) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      const menu = item as Record<string, unknown>;
      const route = normalizeRoute(menu.route);
      if (route) routes.add(route);
      visit(menu.children);
    }
  };
  visit(menus);
  return routes;
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as JsonRecord
    : null;
}

async function getJson(url: string): Promise<unknown> {
  try {
    const response = await fetch(`${API_URL}${url}`, {
      credentials: "include",
      cache: "no-store",
    });
    return response.ok ? await response.json().catch(() => null) : null;
  } catch {
    return null;
  }
}

async function markNotificationRead(notification: AdminNotification): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/admin/notifications/read`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notification_id: notification.id, category: notification.category }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function asRows(payload: unknown): JsonRecord[] {
  const record = asRecord(payload);
  const rows = Array.isArray(payload) ? payload : record?.data;
  return Array.isArray(rows)
    ? rows.map(asRecord).filter((row): row is JsonRecord => row !== null)
    : [];
}

function isActive(value: unknown) {
  return value === true || value === 1 || value === "1" || String(value).toLowerCase() === "true";
}

function dueNotifications(
  rows: JsonRecord[],
  category: Exclude<AdminNotificationCategory, "approval" | "billing_due">,
  titleFor: (row: JsonRecord) => string,
  descriptionFor: (row: JsonRecord) => string,
  hrefFor: (row: JsonRecord) => string,
  now: number,
  shouldNotify: (row: JsonRecord) => boolean = () => true,
): AdminNotification[] {
  return rows.flatMap((row) => {
    const dueAtValue = row.payment_due_at;
    const dueAt = dueAtValue ? new Date(String(dueAtValue)).getTime() : Number.NaN;
    if (!row.id || !Number.isFinite(dueAt) || dueAt > now || !shouldNotify(row)) return [];

    const dueDate = new Date(dueAt).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const id = `${category}:${String(row.id)}:${String(dueAtValue)}`;
    return [{
      id,
      category,
      href: hrefFor(row),
      title: titleFor(row),
      description: `${descriptionFor(row)} · Jatuh tempo ${dueDate}`,
      created_at: String(row.created_at || dueAtValue),
    }];
  });
}

export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const viewedIdsRef = useRef<Set<string>>(new Set());
  const previousUnreadIdsRef = useRef<Set<string>>(new Set());
  const hasInitialNotificationSnapshotRef = useRef(false);
  const soundPreferenceRef = useRef<{ enabled: boolean; type: AdminNotificationSoundType }>({ enabled: false, type: "soft_chime" });
  const routesRef = useRef<Set<string> | null>(null);
  const adminIdRef = useRef<string | null>(null);

  const markAsViewed = useCallback(async (id: string) => {
    const selected = notifications.find((item) => item.id === id);
    if (!selected) return;
    const viewedIds = new Set(viewedIdsRef.current);
    viewedIds.add(id);
    viewedIdsRef.current = viewedIds;
    previousUnreadIdsRef.current.delete(id);
    setNotifications((current) => current.filter((item) => item.id !== id));
    const saved = await markNotificationRead(selected);
    if (!saved) {
      const reverted = new Set(viewedIdsRef.current);
      reverted.delete(id);
      viewedIdsRef.current = reverted;
      previousUnreadIdsRef.current.add(id);
      setNotifications((current) => current.some((item) => item.id === id)
        ? current
        : [selected, ...current].sort((left, right) =>
            new Date(right.created_at || 0).getTime() - new Date(left.created_at || 0).getTime(),
          ));
    }
  }, [notifications]);

  useEffect(() => {
    let mounted = true;
    const loadAdminPreferences = async () => {
      const identityPayload = asRecord(await getJson("/auth/user/system-me"));
      const identityUser = asRecord(identityPayload?.user);
      const currentAdminId = String(identityUser?.id || "").trim() || null;
      if (currentAdminId !== adminIdRef.current) {
        viewedIdsRef.current = new Set();
        previousUnreadIdsRef.current = new Set();
        hasInitialNotificationSnapshotRef.current = false;
        routesRef.current = null;
      }
      adminIdRef.current = currentAdminId;
      if (!routesRef.current) {
        const menusPayload = await getJson("/menus/system-sidebar");
        const menuRows = Array.isArray(menusPayload) ? menusPayload : asRecord(menusPayload)?.data;
        routesRef.current = collectRoutes(menuRows);
      }
    };

    const loadNotifications = async () => {
      try {
        await loadAdminPreferences();
        const readStatePayload = asRecord(await getJson("/admin/notifications/read-state"));
        const serverReadIds = new Set<string>(
          (Array.isArray(readStatePayload?.data) ? readStatePayload.data : []).map(String),
        );
        // Also keep this-session optimistic reads if the API is temporarily unavailable.
        for (const id of viewedIdsRef.current) serverReadIds.add(id);
        viewedIdsRef.current = serverReadIds;
        const allowedRoutes = routesRef.current ?? new Set<string>();
        const hasRoute = (route: string) => allowedRoutes.has(normalizeRoute(route));
        const tasks: Array<Promise<unknown>> = [];
        const taskKeys: string[] = [];

        if (hasRoute("/admin/approvals")) {
          taskKeys.push("approvals", "tenant-onboarding");
          tasks.push(
            getJson("/approvals?status=pending"),
            getJson("/admin/tenant-onboarding?status=ALL"),
          );
        }
        if (hasRoute("/admin/unit-usaha")) {
          taskKeys.push("unit-usaha");
          tasks.push(getJson("/admin/unit-usaha"));
        }
        if (hasRoute("/admin/tenants-seller")) {
          taskKeys.push("tenant-sellers");
          tasks.push(getJson("/admin/tenant-sellers"));
        }
        if (hasRoute("/admin/tenants-company")) {
          taskKeys.push("tenant-company");
          tasks.push(getJson("/admin/tenant-company"));
        }
        if (hasRoute("/admin/company-addons")) {
          taskKeys.push("company-addons");
          tasks.push(getJson("/admin/company-addons"));
        }
        if (hasRoute("/admin/keuangan/penerimaan")) {
          taskKeys.push("receipts");
          tasks.push(getJson("/admin/system/receipts?page=1"));
        }

        const payloads = await Promise.all(tasks);
        const payloadByKey = new Map(taskKeys.map((key, index) => [key, payloads[index]]));
        const items: AdminNotification[] = [];

        const approvalPayload = payloadByKey.get("approvals");
        for (const row of asRows(approvalPayload)) {
          items.push({
            id: `approval:${String(row.id)}`,
            category: "approval",
            href: `/admin/approvals/${encodeURIComponent(String(row.id))}`,
            title: String(row.entity_name || "Pengajuan Approval"),
            description: [row.nama || row.requested_by_name, row.email || row.requested_by_email].filter(Boolean).join(" · ") || "Pemohon",
            created_at: String(row.created_at || ""),
          });
        }

        for (const row of asRows(payloadByKey.get("tenant-onboarding"))) {
          const status = String(row.status || "").toLowerCase();
          if (!["pending", "waiting_verification"].includes(status)) continue;
          const routeId = `tenant-${String(row.id)}`;
          const storeName = String(row.store_name || "Toko baru");
          items.push({
            id: `approval:${routeId}`,
            category: "approval",
            href: `/admin/approvals/${encodeURIComponent(routeId)}`,
            title: status === "waiting_verification"
              ? `Verifikasi dokumen · ${storeName}`
              : `Approval aktivasi · ${storeName}`,
            description: [row.full_name, row.email].filter(Boolean).join(" · ") || "Pemohon",
            created_at: String(row.submitted_at || ""),
          });
        }

        for (const row of asRows(payloadByKey.get("receipts"))) {
          if (!row.id) continue;
          const invoiceNo = String(row.invoice_no || row.source_reference || "").trim();
          const payerName = String(row.payer_name || "Pelanggan").trim();
          const amount = Number(row.amount);
          const sourceType = String(row.invoice_source_type || "").trim().toUpperCase();
          const paymentContext = sourceType === "TENANT_ONBOARDING"
            ? "Toko"
            : sourceType === "COMPANY_ONBOARDING"
              ? "Company"
              : "Langganan";
          const approvalStatus = sourceType === "TENANT_ONBOARDING" || sourceType === "COMPANY_ONBOARDING"
            ? "Menunggu approval aktivasi"
            : "Pembayaran berhasil dicatat";
          const amountLabel = Number.isFinite(amount)
            ? `Rp ${amount.toLocaleString("id-ID", { maximumFractionDigits: 0 })}`
            : "";
          const search = invoiceNo || payerName;
          items.push({
            id: `payment_received:${String(row.id)}`,
            category: "payment_received",
            href: `/admin/keuangan/penerimaan?search=${encodeURIComponent(search)}`,
            title: `Pembayaran ${paymentContext} diterima · ${payerName}`,
            description: [approvalStatus, invoiceNo, amountLabel].filter(Boolean).join(" · "),
            created_at: String(row.created_at || row.paid_at || row.posting_date || ""),
          });
        }

        const now = Date.now();
        items.push(
          ...dueNotifications(
            asRows(payloadByKey.get("unit-usaha")),
            "unit_usaha",
            (row) => `Tagihan jatuh tempo · ${String(row.nama_unit || "Unit Usaha")}`,
            (row) => [row.nama_perusahaan, row.subscription_amount ? `Rp ${Number(row.subscription_amount).toLocaleString("id-ID")}` : null].filter(Boolean).join(" · "),
            (row) => `/admin/unit-usaha/${encodeURIComponent(String(row.id))}`,
            now,
            (row) => isActive(row.unit_is_active) && isActive(row.company_is_active),
          ),
          ...dueNotifications(
            asRows(payloadByKey.get("tenant-sellers")),
            "tenant_seller",
            (row) => `Tagihan jatuh tempo · ${String(row.nama || "Tenant Seller")}`,
            (row) => [row.bidang_nama, row.subscription_amount ? `Rp ${Number(row.subscription_amount).toLocaleString("id-ID")}` : null].filter(Boolean).join(" · "),
            (row) => `/admin/tenants-seller/${encodeURIComponent(String(row.id))}`,
            now,
            (row) => isActive(row.is_active),
          ),
          ...dueNotifications(
            asRows(payloadByKey.get("tenant-company")),
            "tenant_company",
            (row) => `Tagihan jatuh tempo · ${String(row.nama_perusahaan || "Company")}`,
            (row) => [row.company_type, row.subscription_amount ? `Rp ${Number(row.subscription_amount).toLocaleString("id-ID")}` : null].filter(Boolean).join(" · "),
            (row) => `/admin/tenants-company/${encodeURIComponent(String(row.id))}`,
            now,
            (row) => isActive(row.is_active ?? row.status_aktif),
          ),
          ...dueNotifications(
            asRows(payloadByKey.get("company-addons")),
            "company_addon",
            (row) => `Tagihan add-on jatuh tempo · ${String(row.addon_name || "Add-on")}`,
            (row) => [row.company_name, row.subscription_amount ? `Rp ${Number(row.subscription_amount).toLocaleString("id-ID")}` : null].filter(Boolean).join(" · "),
            (row) => `/admin/company-addons/${encodeURIComponent(String(row.id))}`,
            now,
            (row) => isActive(row.is_active) && isActive(row.company_is_active),
          ),
        );

        const sourceSettingsPayload = asRecord(await getJson("/admin/notifications/sources"));
        const sourceSettings = new Map<string, boolean>();
        for (const row of asRows(sourceSettingsPayload?.data)) {
          sourceSettings.set(String(row.source_key || ""), row.is_enabled !== false);
        }
        const soundPreference = asRecord(sourceSettingsPayload?.notification_sound);
        soundPreferenceRef.current = {
          enabled: isActive(soundPreference?.enabled),
          type: ["soft_chime", "double_chime", "warm_bell", "gentle_ping"].includes(String(soundPreference?.type))
            ? String(soundPreference?.type) as AdminNotificationSoundType
            : "soft_chime",
        };
        const sourceForCategory = (category: AdminNotificationCategory) => {
          return category;
        };
        const visibleItems = items.filter((item) => sourceSettings.get(sourceForCategory(item.category)) !== false);
        const sorted = visibleItems.sort((left, right) =>
          new Date(right.created_at || 0).getTime() - new Date(left.created_at || 0).getTime(),
        );
        const activeIds = new Set(sorted.map((item) => item.id));
        viewedIdsRef.current = new Set([...serverReadIds].filter((id) => activeIds.has(id)));
        const unreadItems = sorted.filter((item) => !serverReadIds.has(item.id));
        const unreadIds = new Set(unreadItems.map((item) => item.id));
        const hasNewNotification = hasInitialNotificationSnapshotRef.current
          && unreadItems.some((item) => !previousUnreadIdsRef.current.has(item.id));
        previousUnreadIdsRef.current = unreadIds;
        if (hasNewNotification && soundPreferenceRef.current.enabled) {
          playAdminNotificationSound(soundPreferenceRef.current.type);
        }
        hasInitialNotificationSnapshotRef.current = true;
        if (mounted) setNotifications(unreadItems);
      } catch {
        if (mounted) setNotifications([]);
      }
    };

    void loadNotifications();
    const interval = window.setInterval(loadNotifications, 10000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const value = useMemo<AdminNotificationsContextValue>(() => {
    const counts = notifications.reduce((current, item) => {
      current[item.category] += 1;
      return current;
    }, { ...EMPTY_COUNTS });
    return { notifications, counts, totalCount: notifications.length, markAsViewed };
  }, [markAsViewed, notifications]);

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}

export function useAdminNotifications() {
  return useContext(AdminNotificationsContext);
}
