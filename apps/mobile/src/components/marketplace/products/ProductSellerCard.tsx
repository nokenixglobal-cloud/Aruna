//=====================================================================
//apps\mobile\src\components\marketplace\products\ProductSellerCard.tsx
//=====================================================================

import { Image, StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { API_ORIGIN, type Product } from '@/lib/api';
import { useTheme } from '@/theme';

type ProductSellerCardProps = { product: Product; seller?: Record<string, any> | null };

function logoUrl(value: unknown, kind: 'unit' | 'tenant' | 'company' = 'tenant') {
  const path = String(value ?? '').trim();
  if (!path) return undefined;
  if (/^(https?:|data:)/i.test(path)) return path;
  if (/^\/?uploads\//i.test(path)) return `${API_ORIGIN}/${path.replace(/^\//, '')}`;
  if (path.startsWith('/')) return `${API_ORIGIN}${path}`;
  const folder = kind === 'unit' ? 'unit-logo' : kind === 'company' ? 'company-logo' : 'tenants-logo';
  return `${API_ORIGIN}/uploads/${folder}/${path}`;
}

export function ProductSellerCard({ product, seller }: ProductSellerCardProps) {
  const { palette, tokens } = useTheme();
  const colors = { card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary, soft: tokens.surfaceSoft };
  const ownerType = product.unit_uuid ? 'unit' : 'tenant';
  const sellerName = String(product.store_name || product.company_unit_name || product.tenant_name || seller?.name || 'Penjual ARUNA');
  const sellerLogo = logoUrl(product.seller_logo_url || seller?.logo_url || seller?.seller_logo_url, ownerType);
  const company = product.company as any;
  const companyName = product.unit_uuid ? String(product.parent_company_name || company?.company_name || '') : '';
  const companyLogo = logoUrl(product.parent_company_logo || company?.company_logo, 'company');
  const address = String(product.seller_address || seller?.address || seller?.alamat || '').trim();
  const location = [product.seller_city_name, product.seller_province_name].filter(Boolean).join(', ');

  return (
    <AppCard padding={13} radius={12} style={styles.card}>
      <Text style={[styles.eyebrow, { color: colors.muted }]}>DIJUAL OLEH</Text>
      <View style={styles.row}>
        <View style={[styles.logoFrame, { backgroundColor: colors.soft, borderColor: colors.border }]}>
          {sellerLogo ? <Image source={{ uri: sellerLogo }} resizeMode="contain" style={styles.logo} /> : <Text style={[styles.logoInitial, { color: colors.accent }]}>{sellerName.charAt(0).toUpperCase()}</Text>}
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}><Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>{sellerName}</Text><Text style={[styles.verified, { color: colors.accent }]}>✓</Text></View>
          {!!(product.seller_tagline || seller?.tagline) && <Text numberOfLines={1} style={[styles.tagline, { color: colors.muted }]}>{String(product.seller_tagline || seller?.tagline)}</Text>}
          {(address || location) ? <Text numberOfLines={2} style={[styles.location, { color: colors.muted }]}>{[address, location].filter(Boolean).join(' · ')}</Text> : null}
        </View>
      </View>
      {!!companyName && <View style={[styles.companyRow, { borderTopColor: colors.border }]}>
        <View style={[styles.companyLogoFrame, { backgroundColor: colors.soft }]}>
          {companyLogo ? <Image source={{ uri: companyLogo }} resizeMode="contain" style={styles.companyLogo} /> : <Text style={[styles.companyInitial, { color: colors.accent }]}>{companyName.charAt(0).toUpperCase()}</Text>}
        </View>
        <Text style={[styles.companyLabel, { color: colors.muted }]}>Unit usaha milik</Text>
        <Text numberOfLines={1} style={[styles.companyName, { color: colors.text }]}>{companyName}</Text>
      </View>}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {},
  eyebrow: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, marginBottom: 9 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoFrame: { width: 42, height: 42, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 36, height: 36 },
  logoInitial: { fontSize: 17, fontWeight: '800' },
  info: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontSize: 13, fontWeight: '700' },
  verified: { fontSize: 11, fontWeight: '900' },
  tagline: { fontSize: 10, marginTop: 2 },
  location: { fontSize: 10, lineHeight: 14, marginTop: 3 },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 11, paddingTop: 9 },
  companyLogoFrame: { width: 19, height: 19, borderRadius: 5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  companyLogo: { width: 17, height: 17 },
  companyInitial: { fontSize: 10, fontWeight: '800' },
  companyLabel: { fontSize: 9 },
  companyName: { flex: 1, fontSize: 10, fontWeight: '700' },
});
