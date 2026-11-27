import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { File as ExpoFile, Paths } from 'expo-file-system';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { API_URL } from '@/lib/api';
import { useTheme } from '@/theme';

type ApprovalAttachment = { id: string; filename: string; mime: string; size: number; created_at?: string };

function formatSize(bytes: number) {
  if (!bytes) return '—';
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ApprovalAttachments({ token, manpowerId, documents }: { token?: string | null; manpowerId: string; documents: ApprovalAttachment[] }) {
  const { palette, tokens } = useTheme();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const openDocument = async (document: ApprovalAttachment) => {
    if (!token || busyId) return;
    setBusyId(document.id);
    try {
      const safeName = document.filename.replace(/[\\/:*?"<>|]/g, '_');
      const destination = new ExpoFile(Paths.cache, `${Date.now()}-${safeName}`);
      const url = `${API_URL}/company/manpower/documents/${encodeURIComponent(manpowerId)}/${encodeURIComponent(document.id)}/file`;
      const localFile = await ExpoFile.downloadFileAsync(url, destination, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await localFile.preview({ title: document.filename, mimeType: document.mime });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Dokumen tidak dapat dibuka.');
    } finally {
      setBusyId(null);
    }
  };

  return <>
    <AppCard padding={12} radius={8} style={styles.card}>
      <View style={[styles.heading, { borderBottomColor: tokens.borderSoft }]}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'paperclip', android: 'attach_file', web: 'attach_file' }} size={15} tintColor={palette.primary} /></View>
        <View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>Dokumen Pendukung</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Lampiran yang disertakan pada pengajuan Manpower.</Text></View>
      </View>
      {documents.length ? documents.map((document, index) => <View key={document.id} style={[styles.row, index < documents.length - 1 && { borderBottomColor: tokens.borderSoft, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <View style={[styles.fileIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={palette.primary} /></View>
        <View style={styles.fileInfo}><Text numberOfLines={2} style={[styles.fileName, { color: tokens.foreground }]}>{document.filename}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{document.mime} · {formatSize(Number(document.size) || 0)}</Text></View>
        <AppButton title={busyId === document.id ? 'Membuka…' : 'Buka'} variant="outline" size="small" disabled={Boolean(busyId)} onPress={() => void openDocument(document)} style={styles.action} textStyle={styles.actionLabel}>
          {busyId === document.id ? <ActivityIndicator size="small" color={palette.primary} /> : undefined}
        </AppButton>
      </View>) : <Text style={[styles.empty, { color: tokens.textSoft }]}>Tidak ada dokumen yang dilampirkan.</Text>}
    </AppCard>
    <AppConfirmDialog visible={Boolean(error)} title="Dokumen tidak dapat dibuka" description={error} confirmLabel="OK" showCancelButton={false} tone="danger" icon="warning" onClose={() => setError('')} onConfirm={() => setError('')} />
  </>;
}

const styles = StyleSheet.create({
  card: { gap: 0 }, heading: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 8, marginBottom: 2 }, icon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 7, lineHeight: 11 }, row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 }, fileIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, fileInfo: { flex: 1, minWidth: 0, gap: 3 }, fileName: { fontSize: 9, lineHeight: 13, fontWeight: '700' }, action: { minHeight: 30, paddingHorizontal: 9, paddingVertical: 5 }, actionLabel: { fontSize: 8, lineHeight: 11 }, empty: { paddingVertical: 10, fontSize: 8 },
});
