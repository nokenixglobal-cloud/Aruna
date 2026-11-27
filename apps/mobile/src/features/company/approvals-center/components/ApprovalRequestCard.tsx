import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ApprovalRequest } from '../types/approval.types';
import { approvalEntityLabel, approvalRequestTitle, formatApprovalDate, formatApprovalValue } from '../utils/approval.utils';
import { ApprovalStatusBadge } from './ApprovalStatusBadge';

export function ApprovalRequestCard({ request, onPress }: { request: ApprovalRequest; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const requester = request.requested_by_name || formatApprovalValue(request.metadata?.requested_by_name || request.metadata?.email || 'Pemohon');
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.pressable, pressed && { opacity: 0.8 }]}>
    <AppCard padding={11} radius={8} style={styles.card}>
      <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /></View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{approvalRequestTitle(request)}</Text>
        <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{requester} · {approvalEntityLabel(request.entity_type)} · {formatApprovalDate(request.created_at, true)}</Text>
      </View>
      <View style={styles.trailing}><ApprovalStatusBadge status={request.status} /><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} /></View>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({ pressable: { width: '100%' }, card: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 9 }, icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 4 }, title: { fontSize: 10, fontWeight: '800' }, meta: { fontSize: 8 }, trailing: { alignItems: 'flex-end', gap: 5 } });
