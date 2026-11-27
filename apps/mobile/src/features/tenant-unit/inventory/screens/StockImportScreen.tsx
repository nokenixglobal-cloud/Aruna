//============================================================================
//apps\mobile\src\features\tenant-unit\inventory\screens\StockImportScreen.tsx
//============================================================================
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { InventoryPageShell } from '../components/InventoryPageShell';
import type { InventoryMode } from '../types/inventory.types';

export function StockImportScreen({ contextUuid, contextName }: { contextUuid: string; contextName: string; mode: InventoryMode }) {
  const { palette, tokens } = useTheme();
  return <InventoryPageShell contextUuid={contextUuid} contextName={contextName} title="Import stok" subtitle="Persiapan saldo awal dari file" back><ScrollView contentContainerStyle={styles.content}><AppCard padding={14} radius={8} style={styles.hero}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'tablecells', android: 'upload_file', web: 'upload_file' }} size={22} tintColor={palette.primary} /></View><Text style={[styles.title, { color: tokens.foreground }]}>Import persediaan</Text><Text style={[styles.copy, { color: tokens.textSoft }]}>Tampilan import di web saat ini belum terhubung ke endpoint pemrosesan file. Agar data stok tetap akurat, import file belum diaktifkan di mobile.</Text></AppCard><AppCard padding={12} radius={8} tone="soft" style={styles.info}><Text style={[styles.label, { color: tokens.foreground }]}>Catat saldo awal melalui Stock Opname</Text><Text style={[styles.copy, { color: tokens.textSoft }]}>Pilih gudang dan produk, masukkan jumlah fisik, lalu finalisasi hasil pencatatan.</Text><AppButton title="Buka Stock Opname" onPress={() => router.push(`/dashboard/${encodeURIComponent(contextUuid)}/inventory/stock-opname` as any)} /></AppCard></ScrollView></InventoryPageShell>;
}
const styles = StyleSheet.create({ content: { padding: 12, gap: 9 }, hero: { alignItems: 'flex-start', gap: 9 }, icon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, title: { fontSize: 13, fontWeight: '900' }, copy: { fontSize: 9, lineHeight: 15 }, info: { gap: 8 }, label: { fontSize: 10, fontWeight: '800' } });
