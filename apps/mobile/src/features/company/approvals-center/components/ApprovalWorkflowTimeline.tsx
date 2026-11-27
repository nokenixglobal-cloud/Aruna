import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { ApprovalRequestDetail } from '../types/approval.types';
import { approvalStatusLabel } from '../utils/approval.utils';

export function ApprovalWorkflowTimeline({ request }: { request: ApprovalRequestDetail }) {
  const { palette, tokens } = useTheme();
  if (!request.steps?.length) return null;
  return <AppCard padding={12} radius={8} style={styles.card}>
    <View style={[styles.heading, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'point.3.connected.trianglepath.dotted', android: 'timeline', web: 'timeline' }} size={15} tintColor={palette.primary} /></View><View><Text style={[styles.title, { color: tokens.foreground }]}>Tahapan Persetujuan</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>{request.workflow_mode === 'PAR' ? 'Diproses paralel' : 'Diproses berurutan'}</Text></View></View>
    {request.steps.map((step, index) => {
      const key = String(step.status || '').toUpperCase();
      const color = key === 'APPROVED' ? palette.success : key === 'REJECTED' ? palette.danger : key === 'PENDING' ? palette.warning : tokens.textSoft;
      return <View key={step.id || `${step.step_order}-${index}`} style={styles.step}>
        <View style={[styles.stepNumber, { backgroundColor: `${color}18`, borderColor: `${color}45` }]}><Text style={[styles.stepNumberText, { color }]}>{step.step_order || index + 1}</Text></View>
        <View style={styles.stepCopy}><Text style={[styles.role, { color: tokens.foreground }]}>{step.role_name || 'Approver'}</Text><Text style={[styles.meta, { color }]}>{approvalStatusLabel(key)}{step.acted_at ? ` · ${new Date(step.acted_at).toLocaleString('id-ID')}` : ''}</Text>{step.note ? <Text style={[styles.note, { color: tokens.textSoft }]}>{step.note}</Text> : null}</View>
      </View>;
    })}
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 0 }, heading: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 8, marginBottom: 6 }, icon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, title: { fontSize: 10, fontWeight: '900' }, subtitle: { fontSize: 8, marginTop: 2 }, step: { flexDirection: 'row', gap: 8, paddingVertical: 8 }, stepNumber: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, stepNumberText: { fontSize: 9, fontWeight: '900' }, stepCopy: { flex: 1, gap: 3 }, role: { fontSize: 9, fontWeight: '800' }, meta: { fontSize: 8, fontWeight: '700' }, note: { fontSize: 9, lineHeight: 14 } });
