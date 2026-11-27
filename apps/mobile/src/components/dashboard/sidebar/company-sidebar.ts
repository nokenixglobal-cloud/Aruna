import { router } from 'expo-router';
import type { DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import type { CompanyUnit } from '@/lib/api';

const COMPANY_GROUPS = [
  { title: 'Overview', pattern: /company-profile|cooperative-profile|organizer|anggota-shu/ },
  { title: 'Operasional', pattern: /business-partners|hr-payroll|assets/ },
  { title: 'Keuangan & Laporan', pattern: /keuangan|reports/ },
  { title: 'Pengadaan & Tata Kelola', pattern: /rfq-center|approvals-center/ },
  { title: 'Pengaturan Perusahaan', pattern: /pengaturan|company-settings|\bsettings?\b/ },
] as const;

export function groupCompanyMenus(items: DashboardMenuItem[]): Array<[string, DashboardMenuItem[]]> {
  const groups = new Map<string, DashboardMenuItem[]>();
  COMPANY_GROUPS.forEach(({ title }) => groups.set(title, []));
  const other: DashboardMenuItem[] = [];
  for (const item of items) {
    const identity = [item.key, item.route, item.label, item.name].filter(Boolean).join(' ').toLowerCase();
    const route = String(item.route ?? '').split('?')[0].replace(/\/+$/, '').toLowerCase();
    const key = String(item.key ?? '').trim().toLowerCase().replace(/_/g, '-');
    const label = String(item.label ?? item.name ?? '').trim().toLowerCase();
    if (key === 'employee' || label === 'employee' || /\/employee(?:\/|$)/i.test(route)) continue;
    const dashboard = String(item.key ?? '').toLowerCase() === 'dashboard'
      || String(item.label ?? item.name ?? '').trim().toLowerCase() === 'dashboard'
      || route === '/dashboard' || route === 'dashboard';
    const group = dashboard ? COMPANY_GROUPS[0] : COMPANY_GROUPS.find(({ pattern }) => pattern.test(identity));
    if (group) groups.get(group.title)?.push(item);
    else other.push(item);
  }
  const result = [...groups.entries()].filter(([, groupItems]) => groupItems.length > 0);
  if (other.length) result.push(['Lainnya', other]);
  return result;
}

export function navigateCompanyMenu({ route, item, contextUuid, title, unitUuid, companyId, onClose }: {
  route?: string | null;
  item?: DashboardMenuItem;
  contextUuid: string;
  title: string;
  unitUuid?: string;
  companyId: string;
  onClose: () => void;
}) {
  if (!route) return;
  const activeContextUuid = unitUuid ?? contextUuid;
  const routeWithContext = route.replaceAll(':contextUuid', activeContextUuid).replaceAll(':unitUuid', activeContextUuid).replaceAll(':unitId', activeContextUuid).trim();
  const resolvedRoute = routeWithContext.startsWith('/') ? routeWithContext : `/${routeWithContext}`;
  const cleanRoute = resolvedRoute.replace(/\?.*$/, '').replace(/\/$/, '');

  // Company settings must be resolved before the finance aliases below. The
  // word "pengaturan" is also a finance menu label, so letting the generic
  // finance matcher run first sends the company hub to Finance Settings.
  if (!/\/(?:keuangan|finance)(?:\/|$)/i.test(cleanRoute) && /\/(?:pengaturan|settings)(?:\/|$)/i.test(cleanRoute)) {
    const settingsRoute = /\/(?:pengaturan|settings)(?:\/|$)/i;
    const suffix = resolvedRoute.split(settingsRoute)[1]?.replace(/\?.*$/, '').replace(/\/$/, '') ?? '';
    onClose();
    router.push(`/dashboard/company/pengaturan${suffix}` as any);
    return;
  }

  const financePath = resolveFinanceMenuPath(item, resolvedRoute);
  if (financePath) {
    onClose();
    router.push(financePath as any);
    return;
  }
  if (/^\/dashboard\/[^/]+\/unit-konfigurasi(?:\/|$)/i.test(cleanRoute)) {
    onClose();
    router.push({ pathname: cleanRoute as any, params: { mode: 'UNIT', contextName: title, companyId } } as any);
    return;
  }
  const directFeature = /^\/dashboard\/[^/]+\/(?:penjualan|customer|pesanan|pesanan-marketplace|transactions|inventory|products|assembled-products)(?:\/|$)/i.test(cleanRoute);
  if (directFeature || (unitUuid && /^\/dashboard\/[^/]+\/rfq-center(?:\/|$)/i.test(cleanRoute))) {
    onClose();
    router.push(cleanRoute as any);
    return;
  }
  const moduleRoutes: Array<[RegExp, string]> = [
    [/\/approvals-center(?:\/|$)/i, '/dashboard/company/approvals-center'],
    [/\/rfq-center(?:\/|$)/i, '/dashboard/company/rfq-center'],
    [/\/employee(?:\/|$)/i, '/dashboard/employee'],
    [/\/business-partners(?:\/|$)/i, '/dashboard/company/business-partners'],
    [/\/company-profile(?:\/|$)/i, '/dashboard/company/company-profile'],
    [/\/keuangan(?:\/|$)/i, '/dashboard/company/keuangan'],
    [/\/assets(?:\/|$)/i, '/dashboard/company/assets'],
    [/\/hr-payroll(?:\/|$)/i, '/dashboard/company/hr-payroll'],
    [/\/(?:pengaturan|settings)(?:\/|$)/i, '/dashboard/company/pengaturan'],
    [/\/reports(?:\/|$)/i, '/dashboard/company/reports'],
  ];
  if (!unitUuid) {
    const matched = moduleRoutes.find(([pattern]) => pattern.test(resolvedRoute));
    if (matched) {
      const suffix = resolvedRoute.split(matched[0])[1]?.replace(/\?.*$/, '').replace(/\/$/, '') ?? '';
      onClose();
      router.push(`${matched[1]}${suffix}` as any);
      return;
    }
  }
  const dashboardRoute = unitUuid ? `/dashboard/${unitUuid}` : '/dashboard';
  if (cleanRoute === '/dashboard' || cleanRoute === `/dashboard/${contextUuid}` || /(^|\/)dashboard$/.test(cleanRoute)) {
    onClose();
    router.replace(dashboardRoute as any);
    return;
  }
  showUnavailableMenu(route, onClose);
}

function resolveFinanceMenuPath(item: DashboardMenuItem | undefined, route: string): string | null {
  const key = String(item?.key ?? '').trim().toLocaleLowerCase('id-ID').replace(/_/g, '-');
  const label = String(item?.label ?? item?.name ?? '').trim().toLocaleLowerCase('id-ID');
  const routeParts = route.toLocaleLowerCase('id-ID').split(/[/?#]+/).filter(Boolean);
  const identity = `${key} ${label} ${routeParts.join(' ')}`.replace(/_/g, '-');
  const settingsPages: Array<[RegExp, string]> = [
    [/(cash-accounts|akun-kas|akun-kas-rekening)/, 'cash-accounts'],
    [/(expense-categories|kategori-pengeluaran)/, 'expense-categories'],
    [/(income-categories|kategori-pemasukan)/, 'income-categories'],
    [/(limit-approval|batas-persetujuan)/, 'limit-approval'],
    [/(metode-pembayaran|payment-methods)/, 'metode-pembayaran'],
    [/(tax-types|jenis-pajak)/, 'tax-types'],
    [/(periode-akuntansi|accounting-periods)/, 'periode-akuntansi'],
  ];
  const settingsPage = settingsPages.find(([pattern]) => pattern.test(identity));
  if (settingsPage && /(pengaturan|settings|cash-accounts|expense-categories|income-categories|limit-approval|metode-pembayaran|payment-methods|tax-types|periode-akuntansi)/.test(identity)) {
    return `/dashboard/company/keuangan/pengaturan/${settingsPage[1]}`;
  }

  const financeIndex = routeParts.lastIndexOf('keuangan');
  const financeSuffix = financeIndex >= 0 ? routeParts.slice(financeIndex + 1) : [];
  const registeredFinanceRoots = new Set(['anggaran', 'aset-penyusutan', 'hutang', 'kas-bank', 'laporan', 'modal-investasi', 'pajak-kewajiban', 'pemasukan', 'pengeluaran', 'permintaan-dana', 'piutang', 'pengaturan']);
  if (financeSuffix.length && financeSuffix[0] !== 'pendapatan' && registeredFinanceRoots.has(financeSuffix[0])) return null;

  const moduleRoutes: Array<[RegExp, string]> = [
    [/(^|[\s/-])(anggaran|budget|budgets)(?=$|[\s/-])/, 'anggaran'],
    [/(aset-penyusutan|asset-depreciation|depreciation)/, 'aset-penyusutan'],
    [/(^|[\s/-])(hutang|payables|accounts-payable)(?=$|[\s/-])/, 'hutang'],
    [/(kas-bank|cash-bank|cash-accounts)/, 'kas-bank'],
    [/(^|[\s/-])(laporan|reports)(?=$|[\s/-])|(finance-reports|financial-reports)/, 'laporan'],
    [/(modal-investasi|investment-capital|investments)/, 'modal-investasi'],
    [/(pajak-kewajiban|tax-obligations)/, 'pajak-kewajiban'],
    [/(^|[\s/-])(pemasukan|pendapatan|income|revenue)(?=$|[\s/-])/, 'pemasukan'],
    [/(^|[\s/-])(pengaturan|settings)(?=$|[\s/-])/, 'pengaturan'],
    [/(^|[\s/-])(pengeluaran|expenses|expense)(?=$|[\s/-])/, 'pengeluaran'],
    [/(permintaan-dana|fund-requests|fund-request)/, 'permintaan-dana'],
    [/(^|[\s/-])(piutang|receivables|accounts-receivable)(?=$|[\s/-])/, 'piutang'],
  ];
  const matched = moduleRoutes.find(([pattern]) => pattern.test(identity));
  if (matched?.[1] === 'pengaturan' && !/(keuangan|finance)/.test(identity)) return null;
  if (matched && /(keuangan|finance|anggaran|budget|pemasukan|pendapatan|income|revenue|pengeluaran|expense|hutang|payable|piutang|receivable|kas-bank|cash-bank|laporan|finance-reports|financial-reports|investment|modal-investasi|pajak-kewajiban|tax-obligations|permintaan-dana|fund-request|pengaturan|settings)/.test(identity)) {
    return `/dashboard/company/keuangan/${matched[1]}`;
  }
  return null;
}

export function getUnitIconName(unit: CompanyUnit) {
  const value = Array.isArray(unit.bidang_usaha) ? unit.bidang_usaha[0] : unit.bidang_usaha;
  return value && typeof value === 'object' && 'icon' in value && typeof value.icon === 'string' ? value.icon : null;
}

function showUnavailableMenu(route: string, onClose: () => void) {
  onClose();
  setTimeout(() => {
    const label = route.split('/').filter(Boolean).pop()?.replace(/[-_]/g, ' ') || 'ini';
    import('react-native').then(({ Alert }) => Alert.alert('Belum tersedia di mobile', `Menu ${label} belum tersedia di aplikasi mobile.`));
  }, 250);
}
