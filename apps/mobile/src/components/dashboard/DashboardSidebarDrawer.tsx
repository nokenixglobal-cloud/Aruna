//===============================================================
//apps\mobile\src\components\dashboard\DashboardSidebarDrawer.tsx
//===============================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppSideDrawer } from '@/components/ui/overlays/AppSideDrawer';
import { getIcon } from '@/constants/icons';
import type { CompanyUnit } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { fetchCompanyDashboardMenus, fetchTenantDashboardMenus, fetchUnitDashboardMenus, type DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import { groupCompanyMenus, getUnitIconName, navigateCompanyMenu } from './sidebar/company-sidebar';
import { groupTenantMenus, navigateTenantMenu } from './sidebar/tenant-sidebar';

type Props = {
  visible: boolean;
  onClose: () => void;
  scope: 'company' | 'tenant';
  contextUuid: string;
  title: string;
  logoUri?: string;
  units: CompanyUnit[];
  activeUnitUuid?: string;
};

export function DashboardSidebarDrawer({ visible, onClose, scope, contextUuid, title, logoUri, units, activeUnitUuid }: Props) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const [menus, setMenus] = useState<DashboardMenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [expandedUnitUuid, setExpandedUnitUuid] = useState<string | null>(null);
  const [unitMenus, setUnitMenus] = useState<Record<string, DashboardMenuItem[]>>({});
  const [loadingUnitUuid, setLoadingUnitUuid] = useState<string | null>(null);
  const isTenant = scope === 'tenant';

  useEffect(() => {
    if (visible && !isTenant) {
      setExpanded({});
      setExpandedUnitUuid(null);
    }
  }, [isTenant, visible]);

  useEffect(() => {
    if (!visible || !token) return;
    let active = true;
    setLoading(true);
    setError('');
    const load = isTenant ? fetchTenantDashboardMenus(token, contextUuid) : fetchCompanyDashboardMenus(token);
    void load.then((items) => { if (active) setMenus(items); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Menu dashboard gagal dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contextUuid, isTenant, token, visible]);

  const menuGroups = useMemo(() => {
    return isTenant
      ? groupTenantMenus(menus)
      : groupCompanyMenus(menus).map(([label, groupedMenus]) => ({
        key: `company-group-${label}`,
        label,
        menus: groupedMenus,
      }));
  }, [isTenant, menus]);

  const closeAndNavigate = (route?: string | null, unitUuid?: string, menuItem?: DashboardMenuItem) => {
    const companyId = String(user?.company_id ?? user?.company_uuid ?? '');
    if (isTenant) navigateTenantMenu({ route, item: menuItem, contextUuid, title, companyId, onClose });
    else navigateCompanyMenu({ route, item: menuItem, contextUuid, title, unitUuid, companyId, onClose });
  };

  const toggleMenu = (id: string, depth: number) => setExpanded((current) => {
    const currentlyExpanded = current[id] ?? false;
    if (isTenant) return { ...current, [id]: !currentlyExpanded };
    if (depth === 0) return current[id] ? {} : { [id]: true };
    return { ...current, [id]: !currentlyExpanded };
  });

  const ensureMenuExpanded = useCallback((id: string) => {
    setExpanded((current) => current[id] ? current : { ...current, [id]: true });
  }, []);

  const selectUnit = (unit: CompanyUnit) => {
    onClose();
    router.push(`/dashboard/${encodeURIComponent(unit.unit_uuid)}` as any);
  };

  const toggleUnit = async (unitUuid: string) => {
    if (expandedUnitUuid === unitUuid) {
      setExpandedUnitUuid(null);
      return;
    }
    setExpandedUnitUuid(unitUuid);
    if (unitMenus[unitUuid]) return;
    setLoadingUnitUuid(unitUuid);
    try {
      const items = await fetchUnitDashboardMenus(token!, unitUuid);
      setUnitMenus((current) => ({ ...current, [unitUuid]: items }));
    } catch {
      setUnitMenus((current) => ({ ...current, [unitUuid]: [] }));
    } finally {
      setLoadingUnitUuid((current) => current === unitUuid ? null : current);
    }
  };

  return (
    <AppSideDrawer visible={visible} onClose={onClose}>
      <View style={[styles.topAccent, { backgroundColor: palette.primary }]} />
      <View style={[styles.header, { borderBottomColor: tokens.borderSoft }]}>
        <View style={[styles.logoFrame, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
          {logoUri ? <Image source={{ uri: logoUri }} resizeMode="contain" style={styles.logo} /> : <Text style={[styles.logoFallback, { color: palette.primary }]}>{title.trim().charAt(0).toUpperCase() || 'A'}</Text>}
        </View>
        <View style={styles.headerCopy}>
          <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{isTenant ? 'Tenant Dashboard' : 'Company Dashboard'}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup navigasi dashboard" onPress={onClose} style={[styles.close, { backgroundColor: tokens.surfaceSoft }]}>
          <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={17} tintColor={tokens.textSoft} />
        </Pressable>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? <View style={styles.state}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat menu…</Text></View>
          : error ? <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>
            : menuGroups.length ? menuGroups.map((group) => {
              const groupExpanded = expandedGroups[group.key] ?? true;
              const toggleGroup = () => setExpandedGroups((current) => ({ ...current, [group.key]: !(current[group.key] ?? true) }));
              return <View key={group.key} style={styles.group}>
                {group.label && <Pressable accessibilityRole="button" accessibilityState={{ expanded: groupExpanded }} onPress={isTenant ? toggleGroup : undefined} style={styles.groupHeading}>
                  <View style={[styles.groupDot, { backgroundColor: palette.primary }]} /><Text style={[styles.groupTitle, { color: tokens.textSoft }]}>{group.label}</Text><View style={[styles.divider, { backgroundColor: tokens.borderSoft }]} />
                  {isTenant && <SymbolView name={{ ios: groupExpanded ? 'chevron.down' : 'chevron.right', android: groupExpanded ? 'expand_more' : 'chevron_right', web: groupExpanded ? 'expand_more' : 'chevron_right' }} size={13} tintColor={tokens.textSoft} />}
                </Pressable>}
                {groupExpanded && group.menus.map((menu) => <MenuRow key={String(menu.id)} item={menu} tenantMode={isTenant} contextUuid={contextUuid} depth={0} expanded={expanded} onToggle={toggleMenu} ensureExpanded={ensureMenuExpanded} onPress={(route, item) => closeAndNavigate(route, undefined, item)} />)}
              </View>;
            }) : units.length === 0 ? <Text style={[styles.stateText, { color: tokens.textSoft }]}>Belum ada menu yang tersedia.</Text> : null}

        {!isTenant && units.length > 0 && <View style={[styles.group, styles.unitsGroup, { borderTopColor: tokens.borderSoft }]}>
          <View style={styles.groupHeading}><View style={[styles.groupDot, { backgroundColor: palette.primary }]} /><Text style={[styles.groupTitle, { color: tokens.textSoft }]}>Unit Usaha</Text><View style={[styles.divider, { backgroundColor: tokens.borderSoft }]} /></View>
          {units.map((unit) => {
            const unitName = String(unit.unit_name || unit.nama_unit || unit.name || 'Unit usaha');
            const unitUuid = String(unit.unit_uuid);
            const active = unitUuid === String(activeUnitUuid || contextUuid);
            const UnitIcon = getIcon(getUnitIconName(unit));
            const unitExpanded = expandedUnitUuid === unitUuid;
            return <View key={unitUuid}>
              <View style={[styles.unitRow, active && { backgroundColor: tokens.primarySoft }]}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Buka dashboard ${unitName}`} onPress={() => selectUnit(unit)} style={({ pressed }) => [styles.unitMain, pressed && styles.pressed]}>
                  <View style={[styles.unitIcon, { backgroundColor: active ? palette.primary : tokens.surfaceSoft }]}><UnitIcon size={16} color={active ? palette.primaryForeground : palette.primary} strokeWidth={1.8} /></View>
                  <Text numberOfLines={1} style={[styles.menuLabel, { color: active ? palette.primary : tokens.foreground }]}>{unitName}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`${unitExpanded ? 'Tutup' : 'Buka'} menu ${unitName}`} accessibilityState={{ expanded: unitExpanded }} onPress={() => void toggleUnit(unitUuid)} hitSlop={8} style={styles.unitExpand}>
                  {loadingUnitUuid === unitUuid
                    ? <ActivityIndicator size="small" color={palette.primary} />
                    : <SymbolView name={{ ios: unitExpanded ? 'chevron.down' : 'chevron.right', android: unitExpanded ? 'expand_more' : 'chevron_right', web: unitExpanded ? 'expand_more' : 'chevron_right' }} size={16} tintColor={tokens.textSoft} />}
                </Pressable>
              </View>
              {unitExpanded && (loadingUnitUuid === unitUuid
                ? <Text style={[styles.unitEmpty, { color: tokens.textSoft }]}>Memuat menu Unit…</Text>
                : (unitMenus[unitUuid] ?? []).length
                  ? <View style={[styles.unitMenus, { borderLeftColor: tokens.borderSoft }]}>
                    {(unitMenus[unitUuid] ?? []).map((menu) => <MenuRow key={String(menu.id)} item={menu} contextUuid={unitUuid} depth={1} expanded={expanded} onToggle={toggleMenu} ensureExpanded={ensureMenuExpanded} onPress={(route, item) => closeAndNavigate(route, unitUuid, item)} />)}
                  </View>
                  : <Text style={[styles.unitEmpty, { color: tokens.textSoft }]}>Belum ada menu Unit yang diberikan akses.</Text>)}
            </View>;
          })}
        </View>}
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: tokens.borderSoft }]}>
        <Text style={[styles.footerBrand, { color: tokens.foreground }]}>ARUNA</Text>
        <Text style={[styles.footerCaption, { color: tokens.textSoft }]}>Business workspace</Text>
      </View>
    </AppSideDrawer>
  );
}

function MenuRow({ item, tenantMode = false, contextUuid, depth, expanded, onToggle, ensureExpanded, onPress }: { item: DashboardMenuItem; tenantMode?: boolean; contextUuid: string; depth: number; expanded: Record<string, boolean>; onToggle: (id: string, depth: number) => void; ensureExpanded: (id: string) => void; onPress: (route?: string | null, item?: DashboardMenuItem) => void }) {
  const { palette, tokens } = useTheme();
  const pathname = usePathname();
  const id = String(item.id);
  const Icon = getIcon(item.icon);
  const children = item.children ?? [];
  const route = resolveTenantRoute(item.route, contextUuid);
  const isActive = Boolean(route && route !== '/dashboard' && (pathname === route || pathname.startsWith(`${route}/`)));
  const hasActiveChild = children.some((child) => isDashboardMenuActive(child, pathname, contextUuid));
  const isExpanded = expanded[id] ?? (tenantMode && (isActive || hasActiveChild));
  const label = String(item.label || item.name || 'Menu');
  useEffect(() => { if (tenantMode && (isActive || hasActiveChild)) ensureExpanded(id); }, [ensureExpanded, hasActiveChild, id, isActive, tenantMode]);
  const activate = () => {
    // Web treats any Tenant menu with children as a collapsible heading,
    // even when the parent also carries a route.
    if (tenantMode && children.length) { onToggle(id, depth); return; }
    if (item.route) { onPress(item.route, item); return; }
    if (children.length) onToggle(id, depth);
  };
  return <View>
    <View style={[styles.menuRow, { paddingLeft: 8 + depth * 10 }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: isActive }} onPress={activate} style={({ pressed }) => [styles.menuMain, isActive && { backgroundColor: tokens.primarySoft }, pressed && styles.pressed]}>
        <View style={[styles.menuIcon, { backgroundColor: tokens.surfaceSoft }]}><Icon size={16} color={palette.primary} strokeWidth={1.8} /></View>
        <Text numberOfLines={1} style={[styles.menuLabel, { color: tokens.foreground }]}>{label}</Text>
      </Pressable>
      {children.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel={`${isExpanded ? 'Tutup' : 'Buka'} ${label}`} accessibilityState={{ expanded: isExpanded }} onPress={() => onToggle(id, depth)} hitSlop={8} style={styles.expandButton}>
        <SymbolView name={{ ios: isExpanded ? 'chevron.down' : 'chevron.right', android: isExpanded ? 'expand_more' : 'chevron_right', web: isExpanded ? 'expand_more' : 'chevron_right' }} size={16} tintColor={tokens.textSoft} />
      </Pressable>}
    </View>
    {children.length > 0 && isExpanded && children.map((child) => <MenuRow key={String(child.id)} item={child} tenantMode={tenantMode} contextUuid={contextUuid} depth={depth + 1} expanded={expanded} onToggle={onToggle} ensureExpanded={ensureExpanded} onPress={onPress} />)}
  </View>;
}

function resolveTenantRoute(route: string | null | undefined, contextUuid: string) {
  return String(route ?? '').replaceAll(':contextUuid', contextUuid).replaceAll(':unitUuid', contextUuid).replaceAll(':unitId', contextUuid).replace(/\?.*$/, '').replace(/\/$/, '');
}

function isDashboardMenuActive(item: DashboardMenuItem, pathname: string, contextUuid: string): boolean {
  const route = resolveTenantRoute(item.route, contextUuid);
  if (route && route !== '/dashboard' && (pathname === route || pathname.startsWith(`${route}/`))) return true;
  return (item.children ?? []).some((child) => isDashboardMenuActive(child, pathname, contextUuid));
}

const styles = StyleSheet.create({
  topAccent: { height: 2, marginHorizontal: -14 },
  header: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 12 },
  logoFrame: { width: 40, height: 40, borderWidth: StyleSheet.hairlineWidth, borderRadius: 11, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 34, height: 34 },
  logoFallback: { fontSize: 17, fontWeight: '800' },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { fontSize: 13, fontWeight: '800' },
  subtitle: { marginTop: 2, fontSize: 10 },
  close: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: 15, paddingBottom: 16, gap: 18 },
  group: { gap: 3 },
  groupHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 4, paddingHorizontal: 8 },
  groupDot: { width: 6, height: 6, borderRadius: 3 },
  groupTitle: { fontSize: 9, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  divider: { flex: 1, height: StyleSheet.hairlineWidth },
  menuRow: { minHeight: 40, flexDirection: 'row', alignItems: 'center', borderRadius: 10 },
  menuMain: { flex: 1, minWidth: 0, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 8 },
  menuIcon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  menuLabel: { flex: 1, minWidth: 0, fontSize: 12, fontWeight: '600' },
  expandButton: { width: 34, height: 38, alignItems: 'center', justifyContent: 'center' },
  unitsGroup: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 17 },
  unitRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 10, paddingHorizontal: 8 },
  unitMain: { minHeight: 44, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  unitExpand: { width: 34, height: 38, alignItems: 'center', justifyContent: 'center' },
  unitMenus: { marginLeft: 20, borderLeftWidth: StyleSheet.hairlineWidth, paddingLeft: 5 },
  unitEmpty: { paddingVertical: 8, paddingHorizontal: 14, fontSize: 10 },
  unitIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  state: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 10 },
  stateText: { fontSize: 11 },
  error: { fontSize: 11, lineHeight: 16, paddingHorizontal: 8 },
  footer: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderTopWidth: StyleSheet.hairlineWidth },
  footerBrand: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  footerCaption: { fontSize: 9 },
  pressed: { opacity: 0.68 },
});

