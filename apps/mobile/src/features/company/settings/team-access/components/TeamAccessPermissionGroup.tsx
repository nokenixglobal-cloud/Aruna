import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import { collectPermissionKeys } from '../utils/team-access.utils';
import type { TeamAccessMenu } from '../types/team-access.types';
import { TeamAccessPermissionNode } from './TeamAccessPermissionNode';

type Props = {
  scope: 'company' | 'unit';
  title?: string;
  menus: TeamAccessMenu[];
  selected: string[];
  onToggle: (keys: string[], checked: boolean) => void;
  collapsible?: boolean;
  expanded?: boolean;
  onToggleExpanded?: () => void;
};

export function TeamAccessPermissionGroup({ scope, title, menus, selected, onToggle, collapsible = false, expanded = true, onToggleExpanded }: Props) {
  const { palette, tokens } = useTheme();
  const [openMenus, setOpenMenus] = useState<Record<string, string>>({});
  const keys = [...new Set(menus.flatMap(collectPermissionKeys))];
  const selectedCount = keys.filter((key) => selected.includes(key)).length;
  const isCompany = scope === 'company';
  const toggleMenu = (menuId: string, parentId: string) => setOpenMenus((current) => ({
    ...current,
    [parentId]: current[parentId] === menuId ? '' : menuId,
  }));
  const header = <>
    {collapsible && <View style={{ width: 20, height: 24, alignItems: 'center', justifyContent: 'center' }}><SymbolView name={{ ios: expanded ? 'chevron.down' : 'chevron.right', android: expanded ? 'expand_more' : 'chevron_right', web: expanded ? 'expand_more' : 'chevron_right' }} size={13} tintColor={tokens.textSoft} /></View>}
    <View style={{ width: 25, height: 25, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: isCompany ? tokens.primarySoft : `${palette.info}18` }}>
      <SymbolView name={{ ios: isCompany ? 'building.2' : 'storefront', android: isCompany ? 'business' : 'storefront', web: isCompany ? 'business' : 'storefront' }} size={13} tintColor={isCompany ? palette.primary : palette.info} />
    </View>
    <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
      <Text numberOfLines={1} style={{ color: tokens.foreground, fontSize: 9, fontWeight: '900' }}>{title ?? (isCompany ? 'Menu Company' : 'Menu Unit Usaha')}</Text>
      <Text style={{ color: tokens.textMuted, fontSize: 7 }}>{isCompany ? 'Fitur pada tingkat perusahaan' : 'Akses menu khusus untuk unit ini'}</Text>
    </View>
    <Text style={{ color: isCompany ? palette.primary : palette.info, fontSize: 7, fontWeight: '900' }}>{selectedCount}/{keys.length}</Text>
  </>;

  return <View style={{ paddingTop: 7, paddingBottom: 4 }}>
    {collapsible
      ? <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggleExpanded} style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 6, marginBottom: 3 }}>{header}</Pressable>
      : <View style={{ minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 3 }}>{header}</View>}
    {(!collapsible || expanded) && (menus.length
      ? menus.map((menu) => <TeamAccessPermissionNode key={`${scope}-${menu.id}`} menu={menu} selected={selected} onToggle={onToggle} expandedMenus={openMenus} onToggleExpanded={toggleMenu} />)
      : <Text style={{ paddingVertical: 8, color: tokens.textMuted, fontSize: 8 }}>Belum ada menu yang dikonfigurasi.</Text>)}
  </View>;
}
