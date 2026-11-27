//==================================================
//apps\mobile\src\app\tenant\tenant-select\index.tsx
//==================================================

import { useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppCheckbox } from '@/components/ui/forms/AppCheckbox';
import { clearTenantTerms, hasAcceptedTenantTerms } from '@/lib/auth-flow-storage';
import { getIdentityRedirect } from '@/lib/auth/identity-readiness';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';

export default function TenantSelectScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const [agreed, setAgreed] = useState(false); const [ready, setReady] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!token) { router.replace('/login'); return; }
    let active = true;
    setReady(false);
    const check = async () => {
      const redirect = await getIdentityRedirect(token, '/tenant/tenant-select');
      if (!active) return;
      if (redirect) { router.replace(redirect as any); return; }
      const value = await hasAcceptedTenantTerms();
      if (active) { setAgreed(value); setReady(true); }
    };
    void check().catch(() => { if (active) router.replace('/entry' as any); });
    return () => { active = false; };
  }, [token]));
  const choose = (kind: 'standard' | 'premium') => { if (!agreed) return; if (kind === 'standard') router.push('/setup-awal/tenant-bidang-usaha' as any); else router.push('/setup-awal/step1-company' as any); };
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><ScrollView contentContainerStyle={styles.content}><View style={styles.top}><View><Text style={[styles.eyebrow, { color: palette.primary }]}>BUSINESS ONBOARDING</Text><Text style={[styles.step, { color: tokens.textSoft }]}>Pilih ruang kerja untuk usaha Anda</Text></View><Pressable onPress={() => router.replace('/products')}><Text style={[styles.close, { color: tokens.textSoft }]}>✕</Text></Pressable></View><Text style={[styles.title, { color: tokens.foreground }]}>Tentukan ruang kerja bisnis Anda</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>Pilih fondasi dashboard yang sesuai dengan tahap dan kebutuhan usaha.</Text>
      <View style={styles.cards}><OptionCard title="Dashboard Standar" badge="GRATIS" subtitle="Untuk UMKM dan usaha yang ingin mulai lebih sederhana." features={['Setup toko yang ringkas', 'Kelola produk dan transaksi', 'Fitur operasional dasar']} icon="▣" premium={false} onPress={() => choose('standard')} disabled={!agreed} /><OptionCard title="Dashboard Premium" badge="PREMIUM" subtitle="Sistem terintegrasi untuk bisnis dengan struktur dan kontrol lebih tinggi." features={['Struktur perusahaan dan unit', 'Keuangan, aset, dan SDM', 'Approval dan kontrol akses']} icon="✦" premium onPress={() => choose('premium')} disabled={!agreed} /></View>
      <AppCard style={styles.agreement}><AppCheckbox checked={agreed} onChange={(value) => { if (value) router.push('/setup-awal/tenant-terms' as any); else { setAgreed(false); void clearTenantTerms(); } }} label={<Text style={[styles.agreementText, { color: tokens.textSoft }]}>Saya telah membaca dan menyetujui Syarat & Ketentuan Dashboard Tenant.</Text>} /><Pressable onPress={() => router.push('/setup-awal/tenant-terms' as any)} style={styles.termsLink}><Text style={[styles.termsLinkText, { color: palette.primary }]}>Baca seluruh ketentuan</Text></Pressable></AppCard><Text style={[styles.footnote, { color: tokens.textSoft }]}>Persetujuan diperlukan sebelum membuat ruang kerja bisnis.</Text>{!ready && <Text style={[styles.loading, { color: tokens.textSoft }]}>Memuat persetujuan…</Text>}</ScrollView></SafeAreaView>;
}

function OptionCard({ title, badge, subtitle, features, icon, premium, disabled, onPress }: { title: string; badge: string; subtitle: string; features: string[]; icon: string; premium: boolean; disabled: boolean; onPress: () => void }) { const { palette, tokens } = useTheme(); return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.option, { backgroundColor: tokens.card, borderColor: premium ? palette.primary : tokens.borderSoft, opacity: disabled ? 0.55 : pressed ? 0.88 : 1 }, premium && styles.premium]}><View style={styles.optionHeading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.iconText, { color: palette.primary }]}>{icon}</Text></View><View style={styles.optionTitleWrap}><Text style={[styles.optionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.badge, { color: palette.primary }]}>{badge}</Text></View>{premium && <Text style={[styles.premiumTag, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>PRO</Text>}</View><Text style={[styles.optionSubtitle, { color: tokens.textSoft }]}>{subtitle}</Text><View style={styles.features}>{features.map((feature) => <View key={feature} style={styles.feature}><Text style={[styles.check, { color: palette.primary }]}>✓</Text><Text style={[styles.featureText, { color: tokens.textSoft }]}>{feature}</Text></View>)}</View><View style={[styles.cardFooter, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.cardCta, { color: disabled ? tokens.textSoft : palette.primary }]}>{disabled ? 'Setujui ketentuan untuk melanjutkan' : premium ? 'Pilih ruang kerja premium' : 'Mulai gratis'}</Text><Text style={{ color: palette.primary }}>›</Text></View></Pressable>; }

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { padding: 17, paddingBottom: 28, gap: 12 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }, eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2 }, step: { marginTop: 3, fontSize: 10 }, close: { width: 34, height: 34, textAlign: 'center', textAlignVertical: 'center', borderWidth: 1, borderColor: '#7774', borderRadius: 11, overflow: 'hidden', fontSize: 14 }, title: { marginTop: 3, fontSize: 21, lineHeight: 27, fontWeight: '800', textAlign: 'center' }, subtitle: { alignSelf: 'center', maxWidth: 330, fontSize: 11, lineHeight: 17, textAlign: 'center', marginBottom: 5 }, cards: { gap: 11 }, option: { borderWidth: 1, borderRadius: 19, padding: 15, gap: 11 }, premium: { borderWidth: 1.5 }, optionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 }, icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, iconText: { fontSize: 19, fontWeight: '800' }, optionTitleWrap: { flex: 1, gap: 2 }, optionTitle: { fontSize: 14, fontWeight: '800' }, badge: { fontSize: 9, fontWeight: '900', letterSpacing: 1 }, premiumTag: { overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, fontSize: 8, fontWeight: '900' }, optionSubtitle: { fontSize: 11, lineHeight: 16 }, features: { gap: 7 }, feature: { flexDirection: 'row', alignItems: 'center', gap: 8 }, check: { fontSize: 12, fontWeight: '900' }, featureText: { fontSize: 10 }, cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 }, cardCta: { fontSize: 10, fontWeight: '800' }, agreement: { width: '100%', padding: 13, gap: 8 }, agreementText: { fontSize: 10, lineHeight: 16 }, termsLink: { alignSelf: 'flex-start', marginLeft: 30, paddingVertical: 2 }, termsLinkText: { fontSize: 10, fontWeight: '800', textDecorationLine: 'underline' }, footnote: { textAlign: 'center', fontSize: 9 }, loading: { textAlign: 'center', fontSize: 9 } });
