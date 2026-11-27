//==================================================================================================
//apps\mobile\src\features\company\finance\settings\shared\screens\FinanceSettingsResourceScreen.tsx
//==================================================================================================
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';
import { FinanceSettingCard } from '../components/FinanceSettingCard';
import { FinanceSettingsLayout } from '../components/FinanceSettingsLayout';
import type { FinanceSettingField, FinanceSettingRecord, FinanceSettingValues, FinanceSettingWorkspace } from '../types/finance-setting.types';
import { recordToValues } from '../utils/finance-setting.utils';

type Props = { title: string; description: string; fields: FinanceSettingField[]; workspace: FinanceSettingWorkspace; secureToggle?: boolean };
export function FinanceSettingsResourceScreen({ title, description, fields, workspace, secureToggle = false }: Props) {
  const { palette, tokens } = useTheme();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<FinanceSettingRecord | null>(null);
  const [values, setValues] = useState<FinanceSettingValues>({});
  const [pendingToggle, setPendingToggle] = useState<{ item: FinanceSettingRecord; next: boolean } | null>(null);
  const [password, setPassword] = useState('');
  const [busyId, setBusyId] = useState('');
  const activeCount = workspace.items.filter((item) => item.isActive).length;
  const requiredMissing = fields.some((field) => {
    if (!field.required || String(values[field.key] ?? '').trim()) return false;
    const options = field.options ?? (field.key === 'role_id' || field.key === 'type' ? workspace.options : []);
    return options.length === 0;
  });

  const openCreate = () => { setEditing(null); setValues({}); setFormOpen(true); };
  const openEdit = (item: FinanceSettingRecord) => { setEditing(item); setValues(recordToValues(item.raw, fields)); setFormOpen(true); };
  const changeValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const save = async () => {
    const next = { ...values };
    for (const field of fields) if (field.kind === 'select' && !next[field.key]) next[field.key] = (field.options ?? (field.key === 'role_id' || field.key === 'type' ? workspace.options : []))[0]?.value ?? '';
    const missing = fields.find((field) => field.required && !String(next[field.key] ?? '').trim());
    if (missing) { workspace.setError(`${missing.label} wajib diisi.`); return; }
    try { await workspace.save(editing?.id, next); setFormOpen(false); } catch { /* Error is surfaced by the workspace. */ }
  };
  const toggle = async (item: FinanceSettingRecord, next: boolean, ownerPassword?: string) => {
    setBusyId(item.id);
    try { await workspace.toggle(item.id, next, ownerPassword); setPendingToggle(null); setPassword(''); }
    catch { /* Error is surfaced by the workspace. */ }
    finally { setBusyId(''); }
  };
  const requestToggle = (item: FinanceSettingRecord, next: boolean) => {
    if (secureToggle) { workspace.setError(''); setPassword(''); setPendingToggle({ item, next }); return; }
    void toggle(item, next);
  };

  return <FinanceSettingsLayout title={title} subtitle={description} backToHome onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.stickyAction}>
      <View style={[styles.iconWell, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} size={17} tintColor={palette.primary} /></View>
      <View style={styles.copy}><Text style={[styles.actionTitle, { color: tokens.foreground }]}>Kelola {title.toLocaleLowerCase('id-ID')}</Text></View>
      <AppButton accessibilityLabel={`Tambah ${title.toLocaleLowerCase('id-ID')}`} size="small" disabled={workspace.loading || workspace.saving} onPress={openCreate} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambah</Text></View></AppButton>
    </AppStickyActionCard>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Data aktif" value={activeCount} icon="checkmark.circle" accentColor={palette.success} />
      <SummaryMetricCard label="Total data" value={workspace.items.length} icon="layers" accentColor={palette.info} />
    </View>
    <View style={styles.listHeading}>
      <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'view_list', web: 'view_list' }} size={15} tintColor={palette.primary} /></View>
      <View style={styles.copy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar {title}</Text></View>
    </View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat pengaturan…</Text></View> : workspace.items.length ? <View style={styles.list}>{workspace.items.map((item) => <FinanceSettingCard key={item.id} item={item} onEdit={() => openEdit(item)} onToggle={(active) => requestToggle(item, active)} busy={busyId === item.id} />)}</View> : <AppEmptyState title={`Belum ada ${title.toLocaleLowerCase('id-ID')}`} description="Gunakan tombol Tambah di bagian bawah untuk mulai mengatur data." />}
    <AppBottomSheet visible={formOpen} onClose={() => !workspace.saving && setFormOpen(false)} title={`${editing ? 'Ubah' : 'Tambah'} ${title.toLocaleLowerCase('id-ID')}`} subtitle="Data pengaturan perusahaan" scrollable maxHeight="86%" stickyFooter={<AppFormActions onCancel={() => setFormOpen(false)} onSubmit={() => void save()} cancelDisabled={workspace.saving} submitDisabled={requiredMissing} submitting={workspace.saving} />}>
      {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
      {fields.map((field) => renderField(field, values, workspace.options, changeValue, tokens.foreground, tokens.textSoft))}
    </AppBottomSheet>
    <AppBottomSheet visible={Boolean(pendingToggle)} onClose={() => !busyId && setPendingToggle(null)} title="Konfirmasi perubahan status" subtitle={`Masukkan password owner untuk ${pendingToggle?.next ? 'mengaktifkan' : 'menonaktifkan'} data.`} maxHeight="60%" stickyFooter={<AppFormActions onCancel={() => setPendingToggle(null)} onSubmit={() => pendingToggle && void toggle(pendingToggle.item, pendingToggle.next, password)} cancelDisabled={Boolean(busyId)} submitDisabled={!password.trim()} submitting={Boolean(busyId)} submitLabel="Konfirmasi" />}>
      {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
      <AppTextInput label="Password owner" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" required placeholder="Masukkan password owner" />
    </AppBottomSheet>
  </FinanceSettingsLayout>;
}

function renderField(field: FinanceSettingField, values: FinanceSettingValues, remoteOptions: { value: string; label: string }[], onChange: (key: string, value: string) => void, foreground: string, soft: string) {
  const value = values[field.key] ?? '';
  if (field.kind === 'select') {
    const options = field.options ?? (field.key === 'role_id' || field.key === 'type' ? remoteOptions : []);
    if (!options.length) return <AppCard key={field.key} padding={9}><Text style={{ color: soft, fontSize: 9 }}>{field.label} belum tersedia. Periksa koneksi dan muat ulang halaman.</Text></AppCard>;
    return <View key={field.key} style={styles.field}><Text style={[styles.label, { color: foreground }]}>{field.label}{field.required ? ' *' : ''}</Text><AppFilterTabs accessibilityLabel={field.label} options={options} value={value || options[0].value} onValueChange={(next) => onChange(field.key, next)} scrollable /></View>;
  }
  if (field.kind === 'multiline') return <AppTextArea key={field.key} label={field.label} value={value} onChangeText={(next) => onChange(field.key, next)} placeholder={field.placeholder} minHeight={66} />;
  return <AppTextInput key={field.key} label={field.label} value={value} onChangeText={(next) => onChange(field.key, next)} placeholder={field.placeholder} keyboardType={field.kind === 'number' ? 'decimal-pad' : 'default'} required={field.required} helperText={field.helperText} />;
}

const styles = StyleSheet.create({ stickyAction: { gap: 6, paddingHorizontal: 8 }, stickyButton: { minHeight: 36, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonText: { fontSize: 9, fontWeight: '800' }, iconWell: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 3 }, actionTitle: { fontSize: 9, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }, listIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, listTitle: { fontSize: 10, fontWeight: '800' }, list: { gap: 0 }, loading: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8 }, error: { fontSize: 9, lineHeight: 14 }, field: { gap: 5 }, label: { fontSize: 9, fontWeight: '800' } });
