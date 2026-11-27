import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useTheme } from '@/theme';
import type { ApprovalCompanyRole, ApprovalConfig } from '../types/approval.types';
import { saveCompanyApprovalConfig } from '../services/approval-config.service';

export function ApprovalConfigCard({ config }: { config: ApprovalConfig }) {
  const { palette, tokens } = useTheme();
  const steps = config.workflow_steps ?? [];
  const scope = String(config.menu_scope || 'COMPANY').toUpperCase();
  return <AppCard padding={12} radius={8} style={styles.configCard}>
    <View style={styles.configTop}><View style={styles.configCopy}><Text numberOfLines={1} style={[styles.configTitle, { color: tokens.foreground }]}>{config.menu?.label || config.menu_label || config.menu_id}</Text><Text style={[styles.configMeta, { color: tokens.textSoft }]}>{scope === 'UNIT' ? 'Unit usaha' : 'Company'} · {config.workflow_mode === 'PAR' ? 'Paralel' : 'Berurutan'}</Text></View><View style={[styles.statePill, { backgroundColor: config.need_approval ? `${palette.success}18` : `${tokens.textSoft}18` }]}><Text style={{ color: config.need_approval ? palette.success : tokens.textSoft, fontSize: 8, fontWeight: '800' }}>{config.need_approval ? 'Aktif' : 'Nonaktif'}</Text></View></View>
    {steps.length > 0 && <View style={[styles.steps, { borderTopColor: tokens.borderSoft }]}>{steps.map((step, index) => <Text key={`${step.step_order}-${index}`} style={[styles.configMeta, { color: tokens.textSoft }]}>Tahap {step.step_order}: {step.role?.name || step.role_name || 'Role approval'}</Text>)}</View>}
  </AppCard>;
}

export function ApprovalConfigEditor({ config, roles, token, companyId, onSaved }: { config: ApprovalConfig; roles: ApprovalCompanyRole[]; token: string; companyId: string; onSaved: () => void }) {
  const { palette, tokens } = useTheme();
  const [enabled, setEnabled] = useState(Boolean(config.need_approval));
  const [mode, setMode] = useState<'SEQ' | 'PAR'>(config.workflow_mode === 'PAR' ? 'PAR' : 'SEQ');
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(() => [...new Set((config.workflow_steps ?? []).map((step) => String(step.role_id || step.company_role_id || step.role?.id || '')).filter(Boolean))]);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; description: string; tone: 'success' | 'danger' } | null>(null);
  const menuName = config.menu?.label || config.menu_label || config.menu_id;
  const activeRoles = roles.filter((role) => role.is_active !== false);

  const save = async () => {
    if (!companyId || !token || saving) return;
    if (enabled && !selectedRoleIds.length) { setConfirmOpen(false); setFeedback({ title: 'Pilih approver', description: 'Aktifkan approval setelah memilih minimal satu role perusahaan.', tone: 'danger' }); return; }
    setSaving(true);
    try {
      await saveCompanyApprovalConfig(token, companyId, { menu_id: config.menu_id, need_approval: enabled, workflow_mode: mode, workflow_steps: enabled ? selectedRoleIds.map((role_id, index) => ({ role_id, step_order: mode === 'PAR' ? 1 : index + 1 })) : [] });
      setConfirmOpen(false);
      setFeedback({ title: 'Konfigurasi tersimpan', description: `Konfigurasi approval ${menuName} berhasil diperbarui.`, tone: 'success' });
      onSaved();
    } catch (cause) {
      setConfirmOpen(false);
      setFeedback({ title: 'Gagal menyimpan', description: cause instanceof Error ? cause.message : 'Konfigurasi approval gagal disimpan.', tone: 'danger' });
    } finally { setSaving(false); }
  };

  return <AppCard padding={12} radius={8} style={styles.configCard}>
    <View style={styles.configTop}><View style={styles.configCopy}><Text numberOfLines={1} style={[styles.configTitle, { color: tokens.foreground }]}>{menuName}</Text><Text style={[styles.configMeta, { color: tokens.textSoft }]}>{String(config.menu_scope || 'COMPANY').toUpperCase() === 'UNIT' ? 'Unit usaha' : 'Company'} · {config.support_approval === false ? 'Tidak mendukung approval' : 'Konfigurasi workflow'}</Text></View><Switch value={enabled} onValueChange={setEnabled} disabled={config.support_approval === false || saving} trackColor={{ false: tokens.borderSoft, true: palette.primary }} /></View>
    {config.support_approval !== false && <>
      <Text style={[styles.formLabel, { color: tokens.textSoft }]}>MODE WORKFLOW</Text>
      <View style={styles.modeRow}>{(['SEQ', 'PAR'] as const).map((value) => <Pressable key={value} onPress={() => setMode(value)} style={[styles.modeOption, { borderColor: mode === value ? palette.primary : tokens.borderSoft, backgroundColor: mode === value ? tokens.primarySoft : tokens.surface }]}><Text style={{ color: mode === value ? palette.primary : tokens.textSoft, fontSize: 9, fontWeight: '800' }}>{value === 'SEQ' ? 'Berurutan' : 'Paralel'}</Text></Pressable>)}</View>
      <Text style={[styles.formLabel, { color: tokens.textSoft }]}>ROLE APPROVER {mode === 'SEQ' ? '· URUTAN PILIHAN MENJADI TAHAP' : '· SEMUA BERJALAN BERSAMAAN'}</Text>
      {activeRoles.length ? <View style={styles.roleList}>{activeRoles.map((role) => { const selected = selectedRoleIds.includes(role.id); return <Pressable key={role.id} onPress={() => setSelectedRoleIds((current) => selected ? current.filter((id) => id !== role.id) : [...current, role.id])} style={[styles.roleOption, { borderColor: selected ? palette.primary : tokens.borderSoft, backgroundColor: selected ? tokens.primarySoft : tokens.surface }]}><Text numberOfLines={1} style={{ flex: 1, color: selected ? palette.primary : tokens.foreground, fontSize: 9, fontWeight: '700' }}>{role.name}</Text><SymbolView name={{ ios: selected ? 'checkmark.circle.fill' : 'circle', android: selected ? 'check_circle' : 'radio_button_unchecked', web: selected ? 'check_circle' : 'radio_button_unchecked' }} size={16} tintColor={selected ? palette.primary : tokens.textSoft} /></Pressable>; })}</View> : <Text style={[styles.configMeta, { color: tokens.textSoft }]}>Role perusahaan belum tersedia. Buat role terlebih dahulu untuk mengaktifkan approval.</Text>}
      <AppButton title={saving ? 'Menyimpan…' : 'Simpan konfigurasi'} size="small" loading={saving} disabled={enabled && !selectedRoleIds.length} onPress={() => setConfirmOpen(true)} style={styles.saveButton} textStyle={styles.buttonLabel} />
    </>}
    <AppConfirmDialog visible={confirmOpen} title="Simpan konfigurasi approval?" description={`${menuName} · ${enabled ? `${mode === 'PAR' ? 'Paralel' : 'Berurutan'} · ${selectedRoleIds.length} role approver` : 'Approval dinonaktifkan'}.`} confirmLabel="Simpan" icon="checkmark" busy={saving} onClose={() => setConfirmOpen(false)} onConfirm={() => void save()} />
    <AppConfirmDialog visible={Boolean(feedback)} title={feedback?.title ?? ''} description={feedback?.description ?? ''} confirmLabel="OK" showCancelButton={false} tone={feedback?.tone ?? 'success'} icon={feedback?.tone === 'danger' ? 'warning' : 'checkmark'} onClose={() => setFeedback(null)} onConfirm={() => setFeedback(null)} />
  </AppCard>;
}

const styles = StyleSheet.create({ configCard: { gap: 8 }, configTop: { flexDirection: 'row', alignItems: 'center', gap: 8 }, configCopy: { flex: 1, gap: 3 }, configTitle: { fontSize: 10, fontWeight: '900' }, configMeta: { fontSize: 8, lineHeight: 13 }, statePill: { borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5 }, steps: { gap: 5, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 2, paddingTop: 8 }, formLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5, marginTop: 6, marginBottom: 3 }, modeRow: { flexDirection: 'row', gap: 7 }, modeOption: { flex: 1, minHeight: 32, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, roleList: { gap: 5 }, roleOption: { minHeight: 35, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, saveButton: { alignSelf: 'stretch', minHeight: 35, marginTop: 4 }, buttonLabel: { fontSize: 9, lineHeight: 12, fontWeight: '800' } });
