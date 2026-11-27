//=============================================================================================
//apps\mobile\src\features\company\settings\team-access\components\TeamAccessPermissionNode.tsx
//=============================================================================================
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { useTheme } from '@/theme';
import { collectPermissionKeys, isPermissionChecked } from '../utils/team-access.utils';
import type { TeamAccessMenu } from '../types/team-access.types';

type Props = {
  menu: TeamAccessMenu;
  depth?: number;
  parentId?: string;
  selected: string[];
  onToggle: (keys: string[], checked: boolean) => void;
  expandedMenus: Record<string, string>;
  onToggleExpanded: (menuId: string, parentId: string) => void;
};

export function TeamAccessPermissionNode({ menu, depth = 0, parentId = 'root', selected, onToggle, expandedMenus, onToggleExpanded }: Props) {
  const { palette, tokens } = useTheme();
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const state = isPermissionChecked(menu, selectedSet);
  const expanded = expandedMenus[parentId] === menu.id;
  const children = menu.children ?? [];
  const scopeColor = menu.menu_scope === 'company' || menu.menu_scope === 'both' ? palette.primary : menu.menu_scope === 'unit' ? palette.info : tokens.textSoft;
  const toggle = () => onToggle(collectPermissionKeys(menu), !state.checked);

  return <View style={{ marginLeft: Math.min(depth * 9, 27), borderBottomColor: tokens.borderSoft, borderBottomWidth: children.length ? 0 : 0.5 }}>
    <View style={{ minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 5 }}>
      {children.length > 0
        ? <Pressable accessibilityRole="button" accessibilityLabel={`${expanded ? 'Tutup' : 'Buka'} ${menu.label}`} accessibilityState={{ expanded }} onPress={() => onToggleExpanded(menu.id, parentId)} style={{ width: 25, height: 30, alignItems: 'center', justifyContent: 'center' }}><SymbolView name={{ ios: expanded ? 'chevron.down' : 'chevron.right', android: expanded ? 'expand_more' : 'chevron_right', web: expanded ? 'expand_more' : 'chevron_right' }} size={14} tintColor={tokens.textSoft} /></Pressable>
        : <View style={{ width: 25 }} />}
      <AppCheckbox checked={state.checked || state.partial} disabled={!state.total} onChange={toggle} style={{ flex: 1, alignItems: 'center' }} label={<View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={1} style={{ color: tokens.foreground, fontSize: 9, fontWeight: '700' }}>{menu.label}</Text>{!!menu.permission_key && <Text numberOfLines={1} style={{ marginTop: 2, color: tokens.textMuted, fontSize: 7 }}>{menu.permission_key}</Text>}</View>
        {!!menu.menu_scope && <Text style={{ color: scopeColor, fontSize: 7, fontWeight: '800' }}>{menu.menu_scope === 'company' ? 'Company' : menu.menu_scope === 'both' ? 'Company & Unit' : menu.menu_scope === 'unit' ? 'Unit' : 'Base'}</Text>}
        {children.length > 0 && state.selected > 0 && <Text style={{ color: palette.primary, fontSize: 7, fontWeight: '900' }}>{state.selected}/{state.total}</Text>}
      </View>} />
    </View>
    {expanded && children.length > 0 && <View style={{ borderTopColor: tokens.borderSoft, borderTopWidth: 0.5, paddingLeft: 4 }}>{children.map((child) => <TeamAccessPermissionNode key={child.id} menu={child} depth={depth + 1} parentId={menu.id} selected={selected} onToggle={onToggle} expandedMenus={expandedMenus} onToggleExpanded={onToggleExpanded} />)}</View>}
  </View>;
}
