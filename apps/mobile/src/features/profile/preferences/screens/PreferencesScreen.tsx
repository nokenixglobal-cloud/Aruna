//==========================================================================
//apps\mobile\src\features\profile\preferences\screens\PreferencesScreen.tsx
//==========================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { ThemeColorPicker } from '@/components/theme/ThemeColorPicker';
import { ThemeCustomizer } from '@/components/theme/ThemeCustomizer';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import type { CustomThemePalette, ThemeColor, ThemeMode } from '@/theme';
import { isThemeColor, isThemePalette } from '@/theme/theme-utils';
import { THEMES } from '@/theme/themes';
import { getUserPreferences, saveNotificationPreferences, saveThemePreferences } from '../services/preferences.service';

export function PreferencesScreen() {
  const { token } = useAuth();
  const { mode, color, palette, customPalette, setMode, setColor, setCustomPalette, resetCustomPalette, tokens } = useTheme();
  const insets = useSafeAreaInsets();
  const [draftMode, setDraftMode] = useState<ThemeMode>(mode);
  const [draftColor, setDraftColor] = useState<ThemeColor>(color);
  const [draftCustomTheme, setDraftCustomTheme] = useState<CustomThemePalette | null>(customPalette);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const savedPreferences = useRef<{ mode: ThemeMode; color: ThemeColor; customTheme: CustomThemePalette | null; notificationsEnabled: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loadError, setLoadError] = useState('');
  const draftPalette = useMemo(() => draftCustomTheme ?? THEMES[draftColor], [draftColor, draftCustomTheme]);
  const saved = savedPreferences.current;
  const hasChanges = Boolean(saved && (
    saved.mode !== draftMode ||
    saved.color !== draftColor ||
    !sameCustomTheme(saved.customTheme, draftCustomTheme) ||
    saved.notificationsEnabled !== notificationsEnabled
  ));

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/products');
  }, []);

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    let active = true;
    getUserPreferences(token).then((data) => {
      if (!active) return;
      const nextMode = data.theme_mode === 'dark' || data.theme_mode === 'light' ? data.theme_mode : mode;
      const nextColor = isThemeColor(data.theme_color) ? data.theme_color : color;
      const nextCustom = isThemePalette(data.custom_theme) ? { ...data.custom_theme, name: 'Custom' } : null;
      const nextNotifications = data.notifications_enabled ?? true;
      setDraftMode(nextMode);
      setDraftColor(nextColor);
      setDraftCustomTheme(nextCustom);
      setNotificationsEnabled(nextNotifications);
      savedPreferences.current = { mode: nextMode, color: nextColor, customTheme: nextCustom, notificationsEnabled: nextNotifications };
    }).catch((error: unknown) => {
      if (!active) return;
      setLoadError(error instanceof Error ? error.message : 'Preferensi belum dapat dimuat. Tema lokal tetap bisa diatur.');
      savedPreferences.current = { mode, color, customTheme: customPalette, notificationsEnabled: true };
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  // Load saved choices into draft state only; the global theme changes on Save.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const save = async () => {
    if (!token) return;
    setSaving(true);
    setNotice(null);
    try {
      let themeSaved = false;
      try {
        await saveThemePreferences(token, { theme_mode: draftMode, theme_color: draftColor, custom_theme: draftCustomTheme });
        themeSaved = true;
        await saveNotificationPreferences(token, notificationsEnabled);
      } catch (error) {
        const previous = savedPreferences.current;
        if (themeSaved && previous) {
          try {
            await saveThemePreferences(token, { theme_mode: previous.mode, theme_color: previous.color, custom_theme: previous.customTheme });
          } catch (rollbackError) {
            const cause = error instanceof Error ? error.message : 'Preferensi gagal disimpan.';
            const rollback = rollbackError instanceof Error ? rollbackError.message : 'gagal dipulihkan';
            throw new Error(`${cause} Tema sebelumnya juga gagal dipulihkan: ${rollback}`);
          }
        }
        throw error;
      }
      setMode(draftMode);
      setColor(draftColor);
      if (draftCustomTheme) setCustomPalette(draftCustomTheme);
      else resetCustomPalette();
      savedPreferences.current = { mode: draftMode, color: draftColor, customTheme: draftCustomTheme, notificationsEnabled };
      setLoadError('');
      setNotice({ type: 'success', text: 'Preferensi berhasil disimpan ke akun Anda.' });
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Preferensi gagal disimpan. Silakan coba lagi.' });
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    leave();
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: tokens.background }]}>
      <AppPageHeader title="Preferensi Tampilan" subtitle="Tema dan notifikasi akun" onBack={leave} />
      {loading ? (
        <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Memuat preferensi…</Text></View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {!!loadError && <Feedback type="error" text={`${loadError} Perubahan tetap dapat disimpan.`} />}

            <View style={styles.sectionBlock}>
              <SectionHeading icon="circle.lefthalf.filled" title="Tampilan aplikasi" subtitle="Pilih mode dan warna untuk seluruh aplikasi." />
              <AppCard padding={14} radius={10} style={styles.sectionCard}>
                <View style={styles.modeRow}>
                  <ModeOption active={draftMode === 'light'} title="Light" description="Terang" icon="sun.max.fill" accentColor={draftPalette.primary} onPress={() => setDraftMode('light')} />
                  <ModeOption active={draftMode === 'dark'} title="Dark" description="Gelap" icon="moon.fill" accentColor={draftPalette.primary} onPress={() => setDraftMode('dark')} />
                </View>
                <View style={[styles.separator, { backgroundColor: tokens.borderSoft }]} />
                <ThemeColorPicker selectedColor={draftColor} selectedCustomPalette={draftCustomTheme} accentColor={draftPalette.primary} onSelectColor={(nextColor) => { setDraftColor(nextColor); setDraftCustomTheme(null); }} />
                <View style={[styles.activeTheme, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
                  <View style={styles.activeThemeCopy}><Text style={[styles.activeLabel, { color: tokens.textSoft }]}>PILIHAN TEMA</Text><Text numberOfLines={1} style={[styles.activeName, { color: tokens.foreground }]}>{draftPalette.name} · {draftMode === 'dark' ? 'Dark Mode' : 'Light Mode'}</Text></View>
                  <View style={[styles.swatch, { backgroundColor: draftPalette.primary }]} />
                </View>
              </AppCard>
            </View>

            <View style={styles.sectionBlock}>
              <SectionHeading icon="paintpalette" title="Warna kustom" subtitle="Atur warna tema secara rinci jika preset belum sesuai." />
              <ThemeCustomizer showHeader={false} value={draftPalette} baseColor={draftColor} accentColor={draftPalette.primary} onApply={(nextPalette) => setDraftCustomTheme({ ...nextPalette, name: 'Custom' })} onReset={() => setDraftCustomTheme(null)} />
            </View>

            <View style={styles.sectionBlock}>
              <SectionHeading icon="bell.badge" title="Notifikasi" subtitle="Atur pemberitahuan umum untuk aktivitas akun." />
              <AppCard padding={14} radius={10} style={styles.sectionCard}>
                <View style={styles.notificationRow}>
                  <View style={[styles.notificationIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: notificationsEnabled ? 'bell.badge.fill' : 'bell.slash', android: notificationsEnabled ? 'notifications_active' : 'notifications_off', web: notificationsEnabled ? 'notifications_active' : 'notifications_off' }} size={17} tintColor={palette.primary} /></View>
                  <View style={styles.notificationCopy}><Text style={[styles.notificationTitle, { color: tokens.foreground }]}>Pemberitahuan aplikasi</Text><Text style={[styles.notificationDescription, { color: tokens.textSoft }]}>Notifikasi keamanan penting tetap dapat diterima.</Text></View>
                  <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} disabled={saving} trackColor={{ false: tokens.border, true: palette.primary }} thumbColor={tokens.card} accessibilityLabel="Aktifkan notifikasi" />
                </View>
              </AppCard>
            </View>
            {notice && <Feedback type={notice.type} text={notice.text} />}
          </ScrollView>
          <AppStickyActionCard dockStyle={{ paddingBottom: Math.max(insets.bottom, 5) }} padding={8} radius={9} style={styles.stickyActions}>
            <AppFormActions onCancel={cancel} onSubmit={() => void save()} cancelDisabled={saving} submitDisabled={!hasChanges} submitting={saving} style={styles.stickyFormActions} />
          </AppStickyActionCard>
        </>
      )}
    </SafeAreaView>
  );
}

function sameCustomTheme(a: CustomThemePalette | null, b: CustomThemePalette | null) {
  if (a === b) return true;
  if (!a || !b) return false;
  return (['name', 'primary', 'primaryForeground', 'secondary', 'secondaryForeground', 'accent', 'accentForeground', 'success', 'warning', 'danger', 'info'] as const)
    .every((key) => a[key] === b[key]);
}

function SectionHeading({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.sectionHeading}>
    <View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: icon as any, android: 'settings', web: 'settings' }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.sectionHeadingCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.sectionSubtitle, { color: tokens.textSoft }]}>{subtitle}</Text></View>
  </View>;
}

function ModeOption({ active, title, description, icon, accentColor, onPress }: { active: boolean; title: string; description: string; icon: string; accentColor: string; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${title}, ${description}`} hitSlop={5} android_ripple={{ color: tokens.primarySoft }} onPress={onPress} style={({ pressed }) => [styles.modeOption, { backgroundColor: active ? tokens.card : tokens.surfaceSoft, borderColor: active ? accentColor : tokens.borderSoft, opacity: pressed ? 0.78 : 1 }]}>
    <View pointerEvents="none" style={[styles.modeIcon, { backgroundColor: active ? tokens.primarySoft : tokens.card }]}><SymbolView name={{ ios: icon as any, android: title === 'Light' ? 'light_mode' : 'dark_mode', web: title === 'Light' ? 'light_mode' : 'dark_mode' }} size={17} tintColor={accentColor} /></View>
    <View pointerEvents="none" style={styles.modeCopy}><Text style={[styles.modeTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.modeDescription, { color: tokens.textSoft }]}>{description}</Text></View>
    {active && <View pointerEvents="none"><SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={18} tintColor={accentColor} /></View>}
  </Pressable>;
}

function Feedback({ type, text }: { type: 'success' | 'error'; text: string }) {
  const { palette, tokens } = useTheme();
  const color = type === 'success' ? palette.success : palette.danger;
  return <View accessibilityRole={type === 'error' ? 'alert' : undefined} accessibilityLiveRegion={type === 'success' ? 'polite' : 'assertive'} style={[styles.feedback, { borderColor: `${color}44`, backgroundColor: `${color}12` }]}><SymbolView name={{ ios: type === 'success' ? 'checkmark.circle.fill' : 'exclamationmark.circle.fill', android: type === 'success' ? 'check_circle' : 'error', web: type === 'success' ? 'check_circle' : 'error' }} size={16} tintColor={color} /><Text style={[styles.feedbackText, { color: tokens.foreground }]}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 9 }, loadingText: { fontSize: 11 },
  content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 12, gap: 11 },
  sectionBlock: { gap: 7 }, sectionCard: { gap: 13 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 9 }, headingIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }, sectionHeadingCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 12, fontWeight: '800' }, sectionSubtitle: { fontSize: 9, lineHeight: 13 },
  modeRow: { flexDirection: 'row', gap: 8 }, modeOption: { flex: 1, minHeight: 55, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 8, borderWidth: 1, borderRadius: 9 }, modeIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, modeCopy: { flex: 1, minWidth: 0 }, modeTitle: { fontSize: 10, fontWeight: '800' }, modeDescription: { marginTop: 1, fontSize: 8 }, separator: { height: StyleSheet.hairlineWidth }, activeTheme: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 10 }, activeThemeCopy: { gap: 1 }, activeLabel: { fontSize: 7, fontWeight: '800', letterSpacing: 0.8 }, activeName: { fontSize: 9, fontWeight: '700' }, swatch: { width: 19, height: 19, borderRadius: 6 },
  notificationRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 9 }, notificationIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, notificationCopy: { flex: 1, minWidth: 0 }, notificationTitle: { fontSize: 10, fontWeight: '800' }, notificationDescription: { marginTop: 2, fontSize: 8, lineHeight: 12 },
  feedback: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }, feedbackText: { flex: 1, fontSize: 10, lineHeight: 15 }, stickyActions: { gap: 8 }, stickyFormActions: { flex: 1 },
});
