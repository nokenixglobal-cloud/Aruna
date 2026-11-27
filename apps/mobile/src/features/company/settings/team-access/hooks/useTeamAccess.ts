//============================================================================
//apps\mobile\src\features\company\settings\team-access\hooks\useTeamAccess.ts
//============================================================================
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { createTeamAccess, getAccessMenus, getCompanyRoles, getTeamAccess, revokeTeamAccess, toggleTeamAccess, updateTeamAccess } from '../services/team-access.service';
import { getAssignedCompanyRole } from '../utils/team-access.utils';
import type { CompanyRole, CreateTeamAccessPayload, TeamAccessGroup, TeamAccessMenu, TeamAccessMember, TeamAccessMode, TeamAccessPermissionConfig, TeamAccessTarget, TeamAccessUnitMenuGroup, UpdateTeamAccessPayload } from '../types/team-access.types';

export function useTeamAccess() {
  const { token } = useAuth();
  const [groups, setGroups] = useState<TeamAccessGroup[]>([]);
  const [total, setTotal] = useState(0);
  const [roles, setRoles] = useState<CompanyRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [menusLoading, setMenusLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [listError, setListError] = useState('');
  const [rolesError, setRolesError] = useState('');
  const [menusError, setMenusError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [actionError, setActionError] = useState('');
  const [target, setTarget] = useState<TeamAccessTarget | null>(null);
  const [mode, setMode] = useState<TeamAccessMode>('create');
  const [menus, setMenus] = useState<TeamAccessMenu[]>([]);
  const [unitMenuGroups, setUnitMenuGroups] = useState<TeamAccessUnitMenuGroup[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);

  const refresh = useCallback(async (isRefresh = false) => {
    if (!token) { setLoading(false); setRolesLoading(false); return; }
    isRefresh ? setRefreshing(true) : setLoading(true);
    setListError('');
    try {
      const result = await getTeamAccess(token);
      setGroups(result.groups);
      setTotal(result.total);
    } catch (error) {
      setGroups([]); setTotal(0);
      setListError(error instanceof Error ? error.message : 'Gagal memuat daftar akses tim.');
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [token]);

  const loadRoles = useCallback(async () => {
    if (!token) { setRolesLoading(false); return; }
    setRolesLoading(true); setRolesError('');
    try { setRoles((await getCompanyRoles(token)).roles); }
    catch (error) { setRoles([]); setRolesError(error instanceof Error ? error.message : 'Gagal memuat role company.'); }
    finally { setRolesLoading(false); }
  }, [token]);

  useEffect(() => { void refresh(); void loadRoles(); }, [refresh, loadRoles]);

  const openAccessSheet = useCallback(async (member: TeamAccessMember, group: TeamAccessGroup, nextMode: TeamAccessMode) => {
    setTarget({ manpower: member, group }); setMode(nextMode); setMenus([]); setUnitMenuGroups([]);
    setMenusError(''); setSubmitError(''); setSheetOpen(true);
    if (!token) { setMenusError('Sesi login tidak ditemukan.'); return; }
    setMenusLoading(true);
    try {
      const response = await getAccessMenus(token, 'company', 'COMPANY');
      setMenus(response.menus);
      setUnitMenuGroups(response.unit_groups ?? []);
    } catch (error) {
      setUnitMenuGroups([]);
      setMenusError(error instanceof Error ? error.message : 'Gagal memuat menu akses.');
    } finally { setMenusLoading(false); }
  }, [token]);

  const closeAccessSheet = useCallback(() => {
    if (submitting) return;
    setSheetOpen(false); setTarget(null); setMenus([]); setUnitMenuGroups([]); setMenusError(''); setSubmitError('');
  }, [submitting]);

  const submitAccess = useCallback(async (values: { permissions: TeamAccessPermissionConfig }) => {
    if (!token || !target) return false;
    const role = getAssignedCompanyRole(roles, target.manpower);
    if (!role?.id) { setSubmitError('Role yang sesuai dengan jabatan belum tersedia di Company Roles.'); return false; }
    setSubmitting(true); setSubmitError('');
    try {
      if (mode === 'create') {
        const payload: CreateTeamAccessPayload = {
          manpower_id: target.manpower.manpower_id,
          jabatan_id: target.manpower.jabatan_id ?? null,
          company_role_id: role.id,
          permissions: values.permissions,
        };
        await createTeamAccess(token, payload);
      } else {
        const payload: UpdateTeamAccessPayload = {
          manpower_id: target.manpower.manpower_id,
          jabatan_id: target.manpower.jabatan_id ?? null,
          company_role_id: role.id,
          permissions: values.permissions,
        };
        await updateTeamAccess(token, target.manpower.manpower_id, payload);
      }
      setSheetOpen(false); setTarget(null); setMenus([]); setUnitMenuGroups([]);
      await refresh(true);
      return true;
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Perubahan akses gagal disimpan.');
      return false;
    } finally { setSubmitting(false); }
  }, [mode, refresh, roles, target, token]);

  const runMemberAction = useCallback(async (action: 'revoke' | 'toggle', member: TeamAccessMember) => {
    if (!token || !member.user_id) { setActionError('Akun pengguna tidak ditemukan.'); return false; }
    setActionError('');
    try {
      if (action === 'revoke') await revokeTeamAccess(token, member.user_id);
      else await toggleTeamAccess(token, member.user_id);
      await refresh(true);
      return true;
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Aksi akses tim gagal diproses.');
      return false;
    }
  }, [refresh, token]);

  const clearActionError = useCallback(() => setActionError(''), []);
  const assignedRole = target ? getAssignedCompanyRole(roles, target.manpower) : null;

  return {
    groups, total, roles, loading, refreshing, rolesLoading, menusLoading, submitting,
    listError, rolesError, menusError, submitError, actionError,
    target, mode, menus, unitMenuGroups, sheetOpen, assignedRole,
    refresh, openAccessSheet, closeAccessSheet, submitAccess, runMemberAction, clearActionError,
  };
}
