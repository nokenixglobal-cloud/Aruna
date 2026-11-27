//=================================================================================
//apps\mobile\src\features\tenant-unit\customers\components\CustomerDetailSheet.tsx
//=================================================================================
import type { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { API_ORIGIN } from '@/lib/api';
import { useTheme } from '@/theme';
import type { Customer } from '../types/customer.types';

type Props = { customer: Customer | null; onClose: () => void; onEdit?: () => void; showEditButton?: boolean };

export function CustomerDetailSheet({ customer, onClose, onEdit, showEditButton = true }: Props) {
  const { palette, tokens } = useTheme();
  if (!customer) return null;
  const documents = customer.document_urls ?? [];
  const openDocument = (url: string) => {
    const resolved = /^https?:\/\//i.test(url) ? url : `${API_ORIGIN}/${url.replace(/^\/+/, '')}`;
    void Linking.openURL(resolved);
  };

  return <AppBottomSheet visible={Boolean(customer)} onClose={onClose} title={customer.name} subtitle={`${customer.is_company ? 'Badan usaha' : 'Perorangan'} · ${customer.is_active === false ? 'Nonaktif' : 'Aktif'}`} closeLabel="Tutup detail customer" scrollable maxHeight="90%" sheetStyle={styles.sheet} contentContainerStyle={styles.content}>
    <View style={styles.sections}>
      <AppCard padding={12} radius={7} tone="soft" style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: customer.is_company ? 'building.2' : 'person.crop.circle', android: customer.is_company ? 'business' : 'person', web: customer.is_company ? 'business' : 'person' }} size={20} tintColor={palette.primary} /></View>
        <View style={styles.heroCopy}><Text style={[styles.heroName, { color: tokens.foreground }]}>{customer.legal_name || customer.name}</Text><Text style={[styles.heroMeta, { color: tokens.textSoft }]}>{customer.customer_type?.name || 'Tipe customer belum diatur'}{customer.code ? ` · ${customer.code}` : ''}</Text></View>
      </AppCard>

      <DetailGroup title="Kontak & alamat">
        <Info label="Nomor HP" value={customer.phone} icon="phone" />
        <Info label="Email" value={customer.email} icon="mail" />
        <Info label="Alamat" value={customer.address} icon="location" />
      </DetailGroup>
      <DetailGroup title="Profil & legalitas">
        <Info label={customer.is_company ? 'Tanggal berdiri' : 'Tanggal lahir'} value={formatDate(customer.is_company ? customer.established_date : customer.birth_date)} icon="calendar" />
        {!customer.is_company && <Info label="Jenis kelamin" value={customer.gender === 'MALE' ? 'Laki-laki' : customer.gender === 'FEMALE' ? 'Perempuan' : customer.gender} icon="person" />}
        <Info label="NPWP" value={customer.npwp} icon="doc.text" />
        <Info label="NIB" value={customer.nib} icon="checkmark.seal" />
        <Info label="Anggota" value={customer.anggota_id} icon="person.2" />
      </DetailGroup>
      <DetailGroup title="Penanggung jawab">
        <Info label="Nama PIC" value={customer.pic_name} icon="person.crop.circle" />
        <Info label="HP PIC" value={customer.pic_phone} icon="phone" />
      </DetailGroup>
      <DetailGroup title="Pembayaran">
        <Info label="Tipe customer" value={customer.customer_type?.name} icon="person.2" />
        <Info label="Limit kredit" value={Number(customer.credit_limit) > 0 ? currency(Number(customer.credit_limit)) : null} icon="creditcard" />
        <Info label="Termin pembayaran" value={customer.payment_term != null ? `${customer.payment_term} hari` : null} icon="clock" />
        <Info label="Rekening" value={[customer.bank_name, customer.bank_account, customer.bank_account_name].filter(Boolean).join(' · ')} icon="building.columns" />
        <Info label="Total transaksi" value={customer.total_transaction != null ? currency(Number(customer.total_transaction)) : null} icon="chart.bar" />
        <Info label="Poin loyalitas" value={customer.loyalty_point != null ? String(customer.loyalty_point) : null} icon="star" />
        <Info label="Transaksi terakhir" value={formatDate(customer.last_transaction_date)} icon="calendar" />
      </DetailGroup>
      {!!customer.notes && <DetailGroup title="Catatan"><Text style={[styles.notes, { color: tokens.foreground }]}>{customer.notes}</Text></DetailGroup>}
      {!!customer.tags?.length && <DetailGroup title="Tag"><View style={styles.tags}>{customer.tags.map((tag, index) => <View key={`${tag}-${index}`} style={[styles.tag, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.tagText, { color: palette.primary }]}>{tag}</Text></View>)}</View></DetailGroup>}
      {!!documents.length && <DetailGroup title="Dokumen pendukung">{documents.map((url, index) => <Pressable key={`${url}-${index}`} accessibilityRole="link" onPress={() => openDocument(url)} style={[styles.document, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /><Text numberOfLines={1} style={[styles.documentName, { color: tokens.foreground }]}>{fileName(url)}</Text><SymbolView name={{ ios: 'arrow.up.right', android: 'open_in_new', web: 'open_in_new' }} size={14} tintColor={tokens.textSoft} /></Pressable>)}</DetailGroup>}
      {showEditButton && onEdit && <AppButton title="Edit customer" fullWidth onPress={onEdit} />}
    </View>
  </AppBottomSheet>;
}

function DetailGroup({ title, children }: { title: string; children: ReactNode }) {
  const { tokens } = useTheme();
  return <View style={styles.group}><Text style={[styles.groupTitle, { color: tokens.foreground }]}>{title}</Text><AppCard padding={10} radius={7} tone="surface" style={styles.groupCard}>{children}</AppCard></View>;
}

function Info({ label, value, icon }: { label: string; value?: string | number | null; icon: string }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.info, { borderBottomColor: tokens.borderSoft }]}><SymbolView name={{ ios: icon as any, android: 'info', web: 'info' }} size={14} tintColor={palette.primary} /><View style={styles.infoCopy}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{String(value || '—')}</Text></View></View>;
}

function formatDate(value?: string | null) { if (!value) return null; const date = new Date(value); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date); }
function currency(value: number) { return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`; }
function fileName(url: string) { try { return decodeURIComponent(new URL(url, API_ORIGIN).pathname.split('/').pop() || 'Dokumen'); } catch { return url.split('/').pop() || 'Dokumen'; } }

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: 13, borderTopLeftRadius: 17, borderTopRightRadius: 17 }, content: { paddingTop: 8, paddingBottom: 18 }, sections: { gap: 11 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 10 }, heroIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, minWidth: 0, gap: 3 }, heroName: { fontSize: 12, fontWeight: '800' }, heroMeta: { fontSize: 9 }, group: { gap: 5 }, groupTitle: { fontSize: 11, fontWeight: '800' }, groupCard: { gap: 0 }, info: { minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 5 }, infoCopy: { flex: 1, minWidth: 0, gap: 1 }, infoLabel: { fontSize: 8 }, infoValue: { fontSize: 10, lineHeight: 15, fontWeight: '600' }, notes: { fontSize: 10, lineHeight: 16 }, tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, tag: { borderRadius: 5, paddingHorizontal: 8, paddingVertical: 4 }, tagText: { fontSize: 9, fontWeight: '700' }, document: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, paddingHorizontal: 9 }, documentName: { flex: 1, minWidth: 0, fontSize: 9, fontWeight: '600' },
});
