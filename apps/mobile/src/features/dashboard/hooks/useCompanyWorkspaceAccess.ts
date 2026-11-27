import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { hasUserRoleInScope } from '@/lib/api';
import { fetchCompanyDashboardMenus, fetchSidebarCompanyUnits, hasCompanyWorkspaceAccess } from '../services/dashboard-sidebar.service';

type AccessResult = { key: string; status: 'checking' | 'allowed' | 'denied' };

export function useCompanyWorkspaceAccess(enabled = true) {
  const { token, user } = useAuth();
  const isStaff = hasUserRoleInScope(user, 'staff', 'company');
  const isOwner = hasUserRoleInScope(user, 'owner', 'company');
  const isRestrictedStaff = enabled && isStaff && !isOwner;
  const key = `${String(user?.id ?? '')}:${token ?? ''}`;
  const [result, setResult] = useState<AccessResult>({ key: '', status: 'checking' });

  useEffect(() => {
    if (!isRestrictedStaff) {
      setResult({ key, status: 'allowed' });
      return;
    }

    if (!token) {
      setResult({ key, status: 'denied' });
      return;
    }

    let active = true;
    setResult({ key, status: 'checking' });
    void Promise.all([
      fetchCompanyDashboardMenus(token).catch(() => []),
      fetchSidebarCompanyUnits(token).catch(() => []),
    ])
      .then(([menus, units]) => {
        const hasAccess = hasCompanyWorkspaceAccess(menus) || units.length > 0;
        if (active) setResult({ key, status: hasAccess ? 'allowed' : 'denied' });
      })
      .catch(() => {
        if (active) setResult({ key, status: 'denied' });
      });

    return () => { active = false; };
  }, [enabled, isRestrictedStaff, key, token]);

  const resultIsCurrent = result.key === key;
  return {
    isRestrictedStaff,
    hasAccess: !isRestrictedStaff || (resultIsCurrent && result.status === 'allowed'),
    loading: isRestrictedStaff && (!resultIsCurrent || result.status === 'checking'),
  };
}
