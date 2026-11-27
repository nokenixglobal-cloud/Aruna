import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { COMPANY_DOCUMENT_AREAS, type CompanyDocument } from '../types/company-document.types';
import { formatCompanyDocumentDate, formatCompanyDocumentSize } from '../utils/company-document.utils';

export function CompanyDocumentCard({ document, busy, onDetail, onEdit, onDelete }: { document: CompanyDocument; busy?: boolean; onDetail: () => void; onEdit: () => void; onDelete: () => void }) {
  const { palette, tokens } = useTheme();
  const area = COMPANY_DOCUMENT_AREAS.find((item) => item.id === document.category);
  return <AppCard padding={11} radius={10} style={styles.card}>
    <View style={[styles.iconFrame, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: area?.icon as any, android: area?.androidIcon as any, web: area?.androidIcon as any }} size={17} tintColor={palette.primary} /></View>
    <View style={styles.copy}>
      <Text numberOfLines={2} style={[styles.title, { color: tokens.foreground }]}>{document.title}</Text>
      <Text numberOfLines={1} style={[styles.fileName, { color: tokens.textSoft }]}>{document.original_filename}</Text>
      <View style={styles.metaLine}><Text style={[styles.meta, { color: palette.primary }]}>{area?.title ?? 'Dokumen'}</Text><Text style={[styles.dot, { color: tokens.textMuted }]}>·</Text><Text style={[styles.meta, { color: tokens.textSoft }]}>{formatCompanyDocumentSize(document.file_size)}</Text><Text style={[styles.dot, { color: tokens.textMuted }]}>·</Text><Text style={[styles.meta, { color: tokens.textSoft }]}>{formatCompanyDocumentDate(document.updated_at)}</Text></View>
      {!!document.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{document.description}</Text>}
    </View>
    <View style={styles.menu}><AppActionMenuButton title="Aksi dokumen" subtitle={document.title} accessibilityLabel={`Aksi untuk ${document.title}`} items={[
      { key: 'detail', label: 'Detail dokumen', icon: { ios: 'doc.text.magnifyingglass', android: 'description', web: 'description' }, onPress: onDetail },
      { key: 'edit', label: 'Ubah dokumen', icon: { ios: 'pencil', android: 'edit', web: 'edit' }, disabled: busy, onPress: onEdit },
      { key: 'delete', label: 'Hapus dokumen', description: 'Hapus dokumen dari arsip perusahaan.', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, disabled: busy, onPress: onDelete },
    ]} /></View>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { position: 'relative', flexDirection: 'row', alignItems: 'flex-start', gap: 9 }, iconFrame: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, copy: { flex: 1, minWidth: 0, gap: 4, paddingTop: 1, paddingRight: 27 }, title: { fontSize: 10, lineHeight: 14, fontWeight: '900' }, fileName: { fontSize: 8, lineHeight: 11 }, metaLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }, meta: { fontSize: 7, lineHeight: 10, fontWeight: '700' }, dot: { fontSize: 8 }, description: { fontSize: 8, lineHeight: 12 }, menu: { position: 'absolute', top: 0, right: 0, zIndex: 2 } });
