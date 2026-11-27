//====================================
//apps\mobile\src\app\(auth)\entry.tsx
//====================================

import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { fetchCurrentUser, fetchTenantOnboarding, hasUserScope, type AuthUser } from '@/lib/api';
import { getIdentityRedirect } from '@/lib/auth/identity-readiness';
import { useTheme } from '@/theme';

function setupStatus(user: Record<string, any>) {
  return String(user.status_setup ?? user.setup_status ?? user.company_setup_status ?? '').toLowerCase();
}

export default function AuthEntryScreen() {
  const { token, user, loading } = useAuth();
  const { palette, tokens } = useTheme();
  const [resolving, setResolving] = useState(true);
  const resolvedToken = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const resolve = async () => {
      if (loading) return;
      if (resolvedToken.current === (token || 'signed-out')) return;
      resolvedToken.current = token || 'signed-out';
      if (!token) {
        router.replace('/products');
        return;
      }
      const currentUser: AuthUser | null = await fetchCurrentUser(token).catch(() => user);
      if (!currentUser) { router.replace('/products'); return; }
      const status = setupStatus(currentUser);
      const role = String(currentUser.role || '').toLowerCase();
      const isCompany = hasUserScope(currentUser, 'company') || hasUserScope(currentUser, 'company_owner') || role.includes('company') || Boolean(currentUser.company_id || currentUser.company_uuid);
      const isTenant = hasUserScope(currentUser, 'tenant') || role.includes('tenant') || Boolean(currentUser.tenant_id || currentUser.tenantId || currentUser.contextUuid);
      const approved = currentUser.is_approved === true;

      if (status === 'waiting_verification') {
        const tenantApplication = await fetchTenantOnboarding(token).catch(() => null);
        if (tenantApplication?.application?.status === 'WAITING_VERIFICATION') {
          router.replace('/setup-awal/tenant-waiting-approval' as any);
          return;
        }
        router.replace('/setup-awal/verification-menunggu' as any);
        return;
      }
      if (status === 'ready_for_payment') {
        router.replace('/setup-awal/step5-payment/method' as any);
        return;
      }

      if (isCompany) {
        if (status === 'waiting_approval' || status === 'pending_approval') router.replace('/setup-awal/waiting-approval');
        else if (status === 'waiting_payment' || status === 'payment_pending') router.replace('/setup-awal/step5-payment/method');
        else if (status === 'approved' && approved) router.replace('/welcome');
        else {
          const destination = status === 'draft' || !status ? '/setup-awal/step1-company' : '/dashboard';
          const identityRedirect = await getIdentityRedirect(token, destination);
          router.replace((identityRedirect || destination) as any);
        }
      } else if (isTenant || status === 'waiting_approval') {
        try {
          const result = await fetchTenantOnboarding(token);
          const application = result.application;
          const tenantId = application?.tenant_id || currentUser.tenant_id || currentUser.tenantId || currentUser.contextUuid;
          if (application?.status === 'WAITING_VERIFICATION' || application?.status === 'PENDING' || application?.status === 'REJECTED') router.replace('/setup-awal/tenant-waiting-approval' as any);
          else if (application?.status === 'APPROVED' && tenantId) router.replace(`/dashboard/${tenantId}`);
          else router.replace('/setup-awal/tenant-waiting-approval' as any);
        } catch { router.replace('/products'); }
      } else if (hasUserScope(user, 'system')) router.replace('/products');
      else if (hasUserScope(currentUser, 'seller') || hasUserScope(currentUser, 'owner')) {
        const identityRedirect = await getIdentityRedirect(token, '/entry');
        router.replace((identityRedirect || '/dashboard') as any);
      }
      else router.replace('/products');
      if (active) setResolving(false);
    };
    void resolve();
    return () => { active = false; };
  }, [loading, token, user]);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.label, { color: tokens.textSoft }]}>{resolving ? 'Menyiapkan akun Anda…' : 'Membuka halaman…'}</Text></View></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }, label: { fontSize: 12, fontWeight: '600' } });
