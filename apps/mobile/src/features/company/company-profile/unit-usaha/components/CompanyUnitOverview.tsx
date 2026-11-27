import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { CompanyUnit } from '../types/company-unit.types';
import { getCompanyUnitSectorName } from '../utils/company-unit-formatters';
import { CompanyUnitMapPicker } from './CompanyUnitMapPicker';

type Props = { unit: CompanyUnit; onPickLogo: () => void; uploadingLogo?: boolean };

export function CompanyUnitOverview({ unit, onPickLogo, uploadingLogo = false }: Props) {
  const { palette, tokens } = useTheme();
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const sector = getCompanyUnitSectorName(unit.bidang_usaha)
    ?? getCompanyUnitSectorName(unit.bidang_usaha_nama)
    ?? getCompanyUnitSectorName(unit.bidang_usaha_name);
  const description = unit.description?.trim() ?? '';
  const descriptionIsLong = description.length > 160;
  const hours = unit.jam_buka || unit.jam_tutup ? `${String(unit.jam_buka || '—').slice(0, 5)} – ${String(unit.jam_tutup || '—').slice(0, 5)}` : null;
  const statusActive = unit.is_active !== false;

  useEffect(() => setDescriptionExpanded(false), [unit.unit_uuid, description]);

  return <View style={styles.content}>
    <AppCard padding={11} radius={11} style={styles.hero}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uploadingLogo ? 'Mengunggah logo unit' : 'Ketuk untuk mengganti logo unit'}
        disabled={uploadingLogo}
        onPress={onPickLogo}
        style={({ pressed }) => [styles.logoButton, { opacity: uploadingLogo ? 0.72 : pressed ? 0.82 : 1 }]}
      >
        {unit.unit_logo
          ? <Image source={{ uri: unit.unit_logo }} resizeMode="contain" style={[styles.logo, { backgroundColor: tokens.surfaceSoft }]} />
          : <View style={[styles.logo, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={19} tintColor={palette.primary} /></View>}
        <View style={[styles.logoEditBadge, { backgroundColor: tokens.card, borderColor: tokens.borderSoft }]}>
          {uploadingLogo ? <ActivityIndicator size="small" color={palette.primary} /> : <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={11} tintColor={palette.primary} />}
        </View>
      </Pressable>
      <View style={styles.heroCopy}>
        <Text numberOfLines={2} style={[styles.name, { color: tokens.foreground }]}>{unit.unit_name || 'Unit usaha'}</Text>
        <Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{unit.tagline || (unit.slug ? `/${unit.slug}` : 'Profil unit usaha')}</Text>
        <View style={styles.heroMeta}>
          <View style={[styles.eyebrow, { backgroundColor: tokens.primarySoft }]}>
            <SymbolView name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }} size={10} tintColor={palette.primary} />
            <Text style={[styles.eyebrowText, { color: palette.primary }]}>Unit perusahaan</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusActive ? tokens.primarySoft : tokens.surfaceSoft }]}>
            <View style={[styles.statusDot, { backgroundColor: statusActive ? palette.success : tokens.textSoft }]} />
            <Text style={[styles.statusText, { color: statusActive ? palette.primary : tokens.textSoft }]}>{statusActive ? 'Aktif' : 'Nonaktif'}</Text>
          </View>
        </View>
      </View>
    </AppCard>

    <View style={styles.infoSection}>
      <SectionHeading title={`PROFILE ${(unit.unit_name || 'UNIT USAHA').trim().toLocaleUpperCase('id-ID')}`} description={unit.tagline?.trim() || 'Profil singkat dan bidang usaha unit.'} />
      <View style={styles.infoRows}>
        <Info label="Bidang usaha" value={sector} last />
      </View>
    </View>

    <View style={styles.infoSection}>
      <Text style={[styles.infoLabel, { color: tokens.textSoft }]}>Deskripsi</Text>
      <Text numberOfLines={descriptionIsLong && !descriptionExpanded ? 3 : undefined} style={[styles.description, { color: description ? tokens.foreground : tokens.textSoft }]}>
        {description || 'Belum ada deskripsi unit.'}
      </Text>
      {descriptionIsLong && <Pressable accessibilityRole="button" accessibilityState={{ expanded: descriptionExpanded }} onPress={() => setDescriptionExpanded((current) => !current)} hitSlop={6}>
        <Text style={[styles.moreText, { color: palette.primary }]}>{descriptionExpanded ? 'Lebih sedikit' : 'Selengkapnya'}</Text>
      </Pressable>}
    </View>

    <View style={styles.infoSection}>
      <SectionHeading title="INFORMASI TAMBAHAN" />
      <View style={styles.infoRows}>
        <Info label="Alamat unit usaha" value={unit.unit_address} />
        <Info label="Telepon" value={unit.telepon} />
        <Info label="Email" value={unit.email} />
        <Info label="Jam operasional" value={hours} />
        <Info label="Kode pos pickup" value={unit.shipping_postal_code} />
        <Info label="Instagram" value={unit.instagram} />
        <Info label="Facebook" value={unit.facebook} />
        <Info label="TikTok" value={unit.tiktok} last />
      </View>
    </View>

    <View style={styles.infoSection}>
      <SectionHeading title="TITIK LOKASI PICKUP" description="Titik lokasi dapat diperbarui melalui Ubah Informasi." />
      <CompanyUnitMapPicker latitude={unit.shipping_latitude} longitude={unit.shipping_longitude} />
    </View>
  </View>;
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.sectionHeading}>
    <Text style={[styles.sectionEyebrow, { color: palette.primary }]}>{title}</Text>
    {!!description && <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>{description}</Text>}
  </View>;
}

function Info({ label, value, last = false }: { label: string; value?: unknown; last?: boolean }) {
  const { tokens } = useTheme();
  const text = value == null ? '' : String(value);
  return <View style={[styles.infoRow, !last && { borderBottomColor: tokens.borderSoft }]}>
    <Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: text ? tokens.foreground : tokens.textSoft }]}>{text || 'Belum dilengkapi'}</Text>
  </View>;
}

const styles = StyleSheet.create({
  content: { gap: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoButton: { width: 46, height: 46, position: 'relative' },
  logo: { width: 44, height: 44, borderRadius: 11 },
  logoFallback: { alignItems: 'center', justifyContent: 'center' },
  logoEditBadge: { position: 'absolute', right: -2, bottom: -2, width: 19, height: 19, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontSize: 14, lineHeight: 18, fontWeight: '900' },
  caption: { fontSize: 9, lineHeight: 13 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  eyebrow: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 3 },
  eyebrowText: { fontSize: 8, fontWeight: '800' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 4 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 8, fontWeight: '800' },
  infoSection: { gap: 4, paddingTop: 5 },
  sectionHeading: { gap: 2, paddingHorizontal: 1, paddingBottom: 2 },
  sectionEyebrow: { fontSize: 9, letterSpacing: 0.7, fontWeight: '900' },
  sectionDescription: { fontSize: 9, lineHeight: 13 },
  description: { fontSize: 10, lineHeight: 15, paddingHorizontal: 1 },
  moreText: { fontSize: 9, fontWeight: '800', paddingHorizontal: 1, paddingTop: 2 },
  infoRows: { paddingHorizontal: 1 },
  infoRow: { minHeight: 44, justifyContent: 'center', gap: 2, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 7 },
  infoLabel: { fontSize: 9, fontWeight: '700' },
  infoValue: { fontSize: 10, lineHeight: 14, fontWeight: '600' },
});
