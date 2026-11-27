//===================================================================================
//apps\mobile\src\features\tenant-unit\inventory\components\InventoryMovementCard.tsx
//===================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { InventoryMovement } from '../types/inventory.types';

export function InventoryMovementCard({ item }: { item: InventoryMovement }) {
  const { palette, tokens } = useTheme();
  const incoming = item.direction === 'IN';
  return <AppCard padding={10} radius={7} style={styles.card}><View style={[styles.direction, { backgroundColor: incoming ? tokens.successSoft : tokens.dangerSoft }]}><SymbolView name={incoming ? { ios: 'arrow.down.left', android: 'south_west', web: 'south_west' } : { ios: 'arrow.up.right', android: 'north_east', web: 'north_east' }} size={15} tintColor={incoming ? palette.success : palette.danger} /></View><View style={styles.body}><Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{item.productName}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{[item.variantName, item.warehouseName, item.reason].filter(Boolean).join(' · ')}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textMuted }]}>{dateLabel(item.date)}{item.reference ? ` · ${item.reference}` : ''}</Text></View><View style={styles.quantity}><Text style={[styles.qty, { color: incoming ? palette.success : palette.danger }]}>{incoming ? '+' : '−'}{item.quantity}</Text><Text style={[styles.meta, { color: tokens.textSoft }]}>stok</Text></View></AppCard>;
}
function dateLabel(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date); }
const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 9 }, direction: { width: 30, height: 30, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }, body: { flex: 1, minWidth: 0, gap: 3 }, title: { fontSize: 10, fontWeight: '800' }, meta: { fontSize: 8, lineHeight: 11 }, quantity: { alignItems: 'flex-end', minWidth: 35 }, qty: { fontSize: 11, fontWeight: '900' } });
