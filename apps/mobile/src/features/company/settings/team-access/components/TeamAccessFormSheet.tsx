//========================================================================================
//apps\mobile\src\features\company\settings\team-access\components\TeamAccessFormSheet.tsx
//========================================================================================
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useTheme } from '@/theme';
import { collectPermissionKeys, filterMenuTreeByScope } from '../utils/team-access.utils';
import type { CompanyRole, TeamAccessMenu, TeamAccessMode, TeamAccessPermissionConfig, TeamAccessTarget, TeamAccessUnitMenuGroup } from '../types/team-access.types';
import { TeamAccessPermissionGroup } from './TeamAccessPermissionGroup';

type Props = {
  visible: boolean; mode: TeamAccessMode; target: TeamAccessTarget | null; role: CompanyRole | null;
  menus: TeamAccessMenu[]; menusLoading: boolean; rolesLoading: boolean; loading: boolean;
  unitGroups: TeamAccessUnitMenuGroup[];
  menuError: string; submitError: string; onClose: () => void;
  onSubmit: (values: { permissions: TeamAccessPermissionConfig }) => Promise<boolean>;
};

export function TeamAccessFormSheet({ visible, mode, target, role, menus, unitGroups, menusLoading, rolesLoading, loading, menuError, submitError, onClose, onSubmit }: Props) {
  const { palette, tokens } = useTheme();
  const [permissions, setPermissions] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [openUnitGroupId, setOpenUnitGroupId] = useState<string | null>(null);
  const [unitSearch, setUnitSearch] = useState('');
  const isCreate = mode === 'create';
  const selectedSet = useMemo(() => new Set(permissions), [permissions]);
  const scopedUnitGroups = useMemo(() => unitGroups.map((unit) => ({
    ...unit,
    menus: scopeUnitPermissionKeys(unit.menus, unit.unit_id),
  })), [unitGroups]);
  const allKeys = useMemo(() => [...new Set([
    ...menus.flatMap(collectPermissionKeys),
    ...scopedUnitGroups.flatMap((unit) => unit.menus.flatMap(collectPermissionKeys)),
  ])], [menus, scopedUnitGroups]);
  const companyMenus = useMemo(() => filterMenuTreeByScope(menus, 'company'), [menus]);
  const filteredUnitGroups = useMemo(() => {
    const query = unitSearch.trim().toLocaleLowerCase('id-ID');
    return query
      ? scopedUnitGroups.filter((unit) => unit.unit_name.toLocaleLowerCase('id-ID').includes(query))
      : scopedUnitGroups;
  }, [scopedUnitGroups, unitSearch]);
  const allSelected = allKeys.length > 0 && allKeys.every((key) => selectedSet.has(key));

  useEffect(() => {
    if (!visible || !target) return;
    const availablePermissionKeys = new Set(allKeys);
    const selectedKeys = (target.manpower.permissions ?? []).map((permission) =>
      permission.scope === 'unit' && permission.unit_uuid
        ? toUnitPermissionKey(permission.unit_uuid, permission.feature_key)
        : permission.feature_key,
    );
    setPermissions([...new Set(selectedKeys.filter((key) => availablePermissionKeys.has(key)))]);
    setFormError('');
    setOpenUnitGroupId(null);
    setUnitSearch('');
  }, [visible, target, allKeys]);

  const toggleKeys = (keys: string[], checked: boolean) => setPermissions((current) => checked
    ? [...new Set([...current, ...keys])]
    : current.filter((key) => !keys.includes(key)));

  const save = async () => {
    setFormError('');
    if (!target?.manpower.manpower_id) { setFormError('Data karyawan tidak ditemukan.'); return; }
    if (!role?.id) { setFormError('Role sesuai jabatan belum tersedia. Lengkapi Company Roles terlebih dahulu.'); return; }
    const permissionConfig: TeamAccessPermissionConfig = {
      company: permissions.filter((key) => !key.startsWith('@@unit:')),
      units: scopedUnitGroups.map((unit) => ({
        unit_id: unit.unit_id,
        unit_name: unit.unit_name,
        permission_keys: permissions
          .filter((key) => key.startsWith(`@@unit:${unit.unit_id}:`))
          .map((key) => key.slice(`@@unit:${unit.unit_id}:`.length)),
      })),
    };
    const saved = await onSubmit({ permissions: permissionConfig });
    if (!saved) return;
  };

  return <AppBottomSheet
    visible={visible}
    onClose={onClose}
    title={isCreate ? 'Berikan Akses' : 'Edit Akses'}
    subtitle={isCreate ? 'Ajukan role dan izin menu untuk disetujui' : 'Ajukan perubahan role dan izin menu untuk persetujuan'}
    scrollable
    maxHeight="94%"
    stickyFooter={<View style={{ flexDirection: 'row', gap: 8 }}>
      <AppButton title="Batal" variant="outline" size="small" fullWidth disabled={loading} onPress={onClose} style={{ flex: 1 }} textStyle={{ fontSize: 11 }} />
      <AppButton title={isCreate ? 'Ajukan Akses' : 'Ajukan Perubahan'} variant="primary" size="small" fullWidth loading={loading} disabled={rolesLoading || !role} onPress={() => void save()} style={{ flex: 1 }} textStyle={{ fontSize: 11 }} />
    </View>}
  >
    <View style={{ gap: 10, paddingBottom: 5 }}>
      {target && <AppCard padding={10} radius={8} tone="soft" style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <View style={{ width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: tokens.primarySoft }}><SymbolView name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }} size={21} tintColor={palette.primary} /></View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}><Text numberOfLines={1} style={{ color: tokens.foreground, fontSize: 11, fontWeight: '900' }}>{target.manpower.nama}</Text><Text numberOfLines={1} style={{ color: tokens.textSoft, fontSize: 8 }}>{target.manpower.email || 'Email belum tersedia'} · {target.manpower.jabatan_name || 'Jabatan belum ditentukan'}</Text><Text numberOfLines={1} style={{ color: tokens.textMuted, fontSize: 8 }}>{target.group.name} · {target.group.placement_type === 'company' ? 'Company' : 'Unit Usaha'}</Text></View>
      </AppCard>}

      <View style={{ gap: 4 }}>
        <Text style={{ color: tokens.foreground, fontSize: 11, fontWeight: '900' }}>Role & Akses</Text>
        <Text style={{ color: tokens.textSoft, fontSize: 8, lineHeight: 13 }}>Role company dicocokkan otomatis dari jabatan karyawan.</Text>
        <AppCard padding={10} radius={8} tone="soft" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <SymbolView name={{ ios: 'person.badge.key.fill', android: 'badge', web: 'badge' }} size={16} tintColor={role ? palette.success : palette.warning} />
          <View style={{ flex: 1, gap: 2 }}><Text style={{ color: tokens.textSoft, fontSize: 8 }}>Role untuk jabatan: {target?.manpower.jabatan_name || '—'}</Text><Text style={{ color: role ? tokens.foreground : palette.warning, fontSize: 10, fontWeight: '900' }}>{rolesLoading ? 'Memuat role…' : role?.name || 'Role belum tersedia'}</Text>{!!role?.description && <Text style={{ color: tokens.textSoft, fontSize: 8 }}>{role.description}</Text>}</View>
        </AppCard>
      </View>

      <View style={{ gap: 5 }}>
        <View style={{ gap: 2 }}><Text style={{ color: tokens.foreground, fontSize: 11, fontWeight: '900' }}>Hak Akses Menu</Text><Text style={{ color: tokens.textSoft, fontSize: 8, lineHeight: 13 }}>Izin Company berlaku pada tingkat perusahaan. Izin Unit disimpan terpisah untuk setiap unit.</Text></View>
        <View style={{ alignSelf: 'flex-start', borderRadius: 99, backgroundColor: tokens.primarySoft, paddingHorizontal: 8, paddingVertical: 4 }}><Text style={{ color: palette.primary, fontSize: 8, fontWeight: '900' }}>{permissions.length} izin dipilih</Text></View>
        {menusLoading ? <View style={{ minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><ActivityIndicator color={palette.primary} /><Text style={{ color: tokens.textSoft, fontSize: 9 }}>Memuat menu akses…</Text></View>
          : menuError ? <AppEmptyState title="Menu akses belum termuat" description={menuError} tone="soft" />
            : menus.length || scopedUnitGroups.length ? <AppCard padding={8} radius={8} tone="soft">
              <AppCheckbox checked={allSelected} disabled={!allKeys.length} onChange={(checked) => toggleKeys(allKeys, checked)} label={<Text style={{ color: tokens.foreground, fontSize: 9, fontWeight: '900' }}>Pilih semua menu</Text>} style={{ paddingVertical: 6 }} />
              <View style={{ borderTopColor: tokens.borderSoft, borderTopWidth: 0.5, marginTop: 4, paddingTop: 4 }}>
                <TeamAccessPermissionGroup scope="company" menus={companyMenus} selected={permissions} onToggle={toggleKeys} />
                <View style={{ borderTopColor: tokens.borderSoft, borderTopWidth: 0.5, marginTop: 5 }} />
                {scopedUnitGroups.length > 10 && <AppTextInput
                  value={unitSearch}
                  onChangeText={setUnitSearch}
                  placeholder="Cari nama unit usaha..."
                  accessibilityLabel="Cari unit usaha"
                  returnKeyType="search"
                  density="compact"
                  leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textMuted} />}
                />}
                {filteredUnitGroups.length === 0 && unitSearch.trim()
                  ? <AppEmptyState title="Unit tidak ditemukan" description={`Tidak ada unit dengan nama “${unitSearch.trim()}”.`} tone="soft" />
                  : filteredUnitGroups.map((unit) => {
                    const expanded = openUnitGroupId === unit.unit_id;
                    return <TeamAccessPermissionGroup
                      key={`${unit.unit_id}-${expanded ? 'open' : 'closed'}`}
                      scope="unit"
                      title={unit.unit_name}
                      menus={unit.menus}
                      selected={permissions}
                      onToggle={toggleKeys}
                      collapsible
                      expanded={expanded}
                      onToggleExpanded={() => setOpenUnitGroupId((current) => current === unit.unit_id ? null : unit.unit_id)}
                    />;
                  })}
              </View>
            </AppCard>
            : <AppEmptyState title="Tidak ada menu tersedia" description="Belum ada menu Company atau Unit yang dikonfigurasi untuk perusahaan ini." tone="soft" />}
      </View>

      {!!(formError || submitError) && <AppCard padding={9} radius={8} tone="soft"><Text style={{ color: palette.danger, fontSize: 9, lineHeight: 14 }}>{formError || submitError}</Text></AppCard>}
    </View>
  </AppBottomSheet>;
}

function toUnitPermissionKey(unitId: string, permissionKey: string) {
  return `@@unit:${unitId}:${permissionKey}`;
}

function scopeUnitPermissionKeys(menus: TeamAccessMenu[], unitId: string): TeamAccessMenu[] {
  return menus.map((menu) => ({
    ...menu,
    id: `${unitId}::${menu.id}`,
    selection_key: menu.permission_key ? toUnitPermissionKey(unitId, menu.permission_key) : null,
    children: scopeUnitPermissionKeys(menu.children ?? [], unitId),
  }));
}
