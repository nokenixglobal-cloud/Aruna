import { router } from 'expo-router';
import type { DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';

const TENANT_GROUPS: Record<number, string> = {
  1: 'Overview',
  2: 'Penjualan & Pesanan',
  3: 'Operasional',
  4: 'Persediaan',
  5: 'Master Data',
  6: 'Keuangan',
  7: 'Pengaturan',
};

export type TenantMenuGroup = { key: string; label: string | null; menus: DashboardMenuItem[] };

export function groupTenantMenus(menus: DashboardMenuItem[]): TenantMenuGroup[] {
  const grouped = new Map<number, DashboardMenuItem[]>();
  for (const menu of menus) {
    const order = Number(menu.order_number);
    const groupOrder = Number.isFinite(order) ? order : 9999;
    grouped.set(groupOrder, [...(grouped.get(groupOrder) ?? []), menu]);
  }
  return [...grouped.entries()]
    .sort(([a], [b]) => a - b)
    .flatMap(([order, items]) => {
      const sorted = [...items].sort((a, b) => String(a.label ?? a.name ?? '').localeCompare(String(b.label ?? b.name ?? ''), 'id', { sensitivity: 'base' }));
      const label = TENANT_GROUPS[order] ?? null;
      return label
        ? [{ key: `tenant-group-${order}`, label, menus: sorted }]
        : sorted.map((menu) => ({ key: `tenant-menu-${String(menu.id)}`, label: null, menus: [menu] }));
    });
}

export function isTenantFallbackMenu(item: DashboardMenuItem) {
  return !TENANT_GROUPS[Number(item.order_number)];
}

export function isTenantConfigurationMenu(item: DashboardMenuItem) {
  return /konfigurasi|configuration|settings?/i.test(`${item.key ?? ''} ${item.label ?? item.name ?? ''} ${item.route ?? ''}`);
}

export function navigateTenantMenu({ route, item, contextUuid, title, companyId, onClose }: {
  route?: string | null;
  item?: DashboardMenuItem;
  contextUuid: string;
  title: string;
  companyId: string;
  onClose: () => void;
}) {
  const menuIdentity = `${item?.key ?? ''} ${item?.label ?? item?.name ?? ''} ${item?.route ?? ''}`;
  if (item && /identitas[\s_-]*tenant|tenant[\s_-]*identity/i.test(menuIdentity)) {
    onClose();
    router.push(`/dashboard/${encodeURIComponent(contextUuid)}/identitas-tenant` as any);
    return;
  }
  const isTenantRFQRoot = item && isRFQMenuIdentity(menuIdentity)
    && (Boolean(item.children?.length) || isRFQMenuIdentity(String(item.key ?? '')) || isRFQMenuIdentity(String(item.label ?? item.name ?? '')));
  if (isTenantRFQRoot) {
    onClose();
    router.push(`/dashboard/${encodeURIComponent(contextUuid)}/rfq-center` as any);
    return;
  }
  if (item && isTenantConfigurationMenu(item) && item.children?.length) {
    onClose();
    router.push({ pathname: '/dashboard/[contextUuid]/unit-konfigurasi', params: { contextUuid, mode: 'TENANT', contextName: title, companyId } } as any);
    return;
  }
  if (item && isTenantFallbackMenu(item) && item.children?.length) {
    onClose();
    router.push(`/dashboard/${encodeURIComponent(contextUuid)}/menu-overview?menuKey=${encodeURIComponent(String(item.key ?? item.id))}` as any);
    return;
  }
  if (!route) return;

  const resolvedRoute = route.replaceAll(':contextUuid', contextUuid).replaceAll(':unitUuid', contextUuid).replaceAll(':unitId', contextUuid);
  const cleanRoute = resolvedRoute.replace(/\?.*$/, '').replace(/\/$/, '');
  if (/^\/dashboard\/[^/]+\/unit-konfigurasi(?:\/|$)/i.test(cleanRoute)) {
    onClose();
    router.push({ pathname: cleanRoute as any, params: { mode: 'TENANT', contextName: title, companyId } } as any);
    return;
  }
  if (/^\/dashboard\/[^/]+\/(?:penjualan|customer|pesanan|pesanan-marketplace|transactions|inventory|products|assembled-products)(?:\/|$)/i.test(cleanRoute)
    || /^\/dashboard\/[^/]+\/rfq-center(?:\/|$)/i.test(cleanRoute)) {
    onClose();
    router.push(cleanRoute as any);
    return;
  }
  if (cleanRoute === '/dashboard' || cleanRoute === `/dashboard/${contextUuid}` || /(^|\/)dashboard$/.test(cleanRoute)) {
    onClose();
    router.replace(`/dashboard/${contextUuid}` as any);
    return;
  }
  showUnavailableMenu(route, onClose);
}

function isRFQMenuIdentity(value: string) {
  return /rfq|permintaan\s+penawaran|pusat\s+pengadaan/i.test(value);
}

function showUnavailableMenu(route: string, onClose: () => void) {
  onClose();
  setTimeout(() => {
    const label = route.split('/').filter(Boolean).pop()?.replace(/[-_]/g, ' ') || 'ini';
    import('react-native').then(({ Alert }) => Alert.alert('Belum tersedia di mobile', `Menu ${label} belum tersedia di aplikasi mobile.`));
  }, 250);
}
