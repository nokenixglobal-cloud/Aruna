import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { API_ORIGIN } from '@/lib/api';
import type { TenantIdentity } from '../types/tenant-identity.types';

export function TenantIdentityOverview({ profile }: { profile: TenantIdentity }) {
  const { palette, tokens } = useTheme();
  const [logoFailed, setLogoFailed] = useState(false);
  const address = [profile.alamat_detail, profile.desa_name, profile.kecamatan_name, profile.kabupaten_name, profile.provinsi_name, profile.shipping_postal_code].filter(Boolean).join(', ');
  const logo = resolveTenantLogoUrl(profile.logo_url);
  useEffect(() => { setLogoFailed(false); }, [logo]);
  return <>
    <AppCard padding={13} radius={9} style={styles.hero}>
      <View style={[styles.logoFrame, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>{logo && !logoFailed ? <Image source={{ uri: logo }} resizeMode="contain" onError={() => setLogoFailed(true)} style={styles.logo} /> : <SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={27} tintColor={palette.primary} />}</View>
      <View style={styles.heroCopy}>
        <View style={[styles.eyebrow, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }} size={12} tintColor={palette.primary} /><Text style={[styles.eyebrowText, { color: palette.primary }]}>Profil tenant</Text></View>
        <Text style={[styles.name, { color: tokens.foreground }]}>{profile.name || 'Nama toko'}</Text>
        {!!profile.tagline && <Text style={[styles.tagline, { color: tokens.textSoft }]}>{profile.tagline}</Text>}
      </View>
    </AppCard>

    <AppCard padding={12} radius={8} style={styles.details}>
      <Info icon="building.2" label="Bidang usaha" value={profile.sector_name} />
      <Info icon="mappin.and.ellipse" label="Alamat usaha" value={address} />
      <Info icon="phone" label="Kontak" value={[profile.telepon, profile.email].filter(Boolean).join(' · ')} />
      <Info icon="clock" label="Jam operasional" value={profile.jam_buka || profile.jam_tutup ? `${String(profile.jam_buka || '—').slice(0, 5)} – ${String(profile.jam_tutup || '—').slice(0, 5)}` : null} />
      <Info icon="shippingbox" label="Kode pos pickup" value={profile.shipping_postal_code} last />
    </AppCard>
    {!!profile.description && <AppCard padding={12} radius={8} style={{ gap: 5 }}><Text style={[styles.descriptionLabel, { color: palette.primary }]}>Tentang usaha</Text><Text style={[styles.description, { color: tokens.foreground }]}>{profile.description}</Text></AppCard>}
  </>;
}

function resolveTenantLogoUrl(value?: string | null) {
  const logoUrl = value?.trim();
  if (!logoUrl) return null;
  if (/^data:/i.test(logoUrl)) return logoUrl;
  if (/^https?:\/\//i.test(logoUrl)) {
    try {
      const parsed = new URL(logoUrl);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      return logoUrl;
    } catch { return logoUrl; }
  }
  return `${API_ORIGIN}/${logoUrl.replace(/^\/+/, '')}`;
}

function Info({ icon, label, value, last = false }: { icon: string; label: string; value?: string | null; last?: boolean }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.infoRow, !last && { borderBottomColor: tokens.borderSoft, borderBottomWidth: StyleSheet.hairlineWidth }]}>
    <View style={[styles.infoIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: icon as any, android: (icon === 'mappin.and.ellipse' ? 'location_on' : icon === 'clock' ? 'schedule' : icon) as any, web: (icon === 'mappin.and.ellipse' ? 'location_on' : icon === 'clock' ? 'schedule' : icon) as any }} size={15} tintColor={palette.primary} /></View>
    <View style={styles.infoCopy}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: value ? tokens.foreground : tokens.textSoft }]}>{value || 'Belum dilengkapi'}</Text></View>
  </View>;
}

const styles = StyleSheet.create({ hero: { flexDirection: 'row', alignItems: 'center', gap: 12 }, logoFrame: { width: 68, height: 68, borderWidth: StyleSheet.hairlineWidth, borderRadius: 15, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 6 }, logo: { width: '100%', height: '100%' }, heroCopy: { flex: 1, minWidth: 0, gap: 4 }, eyebrow: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 }, eyebrowText: { fontSize: 8, fontWeight: '800' }, name: { fontSize: 16, lineHeight: 20, fontWeight: '900' }, tagline: { fontSize: 10, lineHeight: 14 }, details: { paddingVertical: 2 }, infoRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 8 }, infoIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, infoCopy: { flex: 1, minWidth: 0, gap: 3 }, infoLabel: { fontSize: 8, fontWeight: '700' }, infoValue: { fontSize: 10, lineHeight: 14, fontWeight: '700' }, descriptionLabel: { fontSize: 9, fontWeight: '800' }, description: { fontSize: 10, lineHeight: 15 } });
