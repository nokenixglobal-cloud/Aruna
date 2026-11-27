//==============================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetCreateScreen.tsx
//==============================================================================
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppSearchableOptionList, AppSearchableSelect, type AppSelectOption } from '@/components/ui/forms/AppSearchableSelect';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { fetchCompanyDashboardProfile } from '@/lib/api';
import { useTheme } from '@/theme';
import { BudgetModuleLayout } from '../components';
import { useBudgetCreateData } from '../hooks';
import { createBudget, fetchBudgetTemplate, fetchExpenseTypes } from '../services/budget.service';
import type { BudgetEntity, BudgetFormAllocation, BudgetFormCategory, BudgetFormItem, ExpenseType } from '../types/budget.types';
import { budgetPeriodLabel, createBudgetPayload, formatBudgetCurrency, makeBudgetEntity } from '../utils/budget.utils';

type BudgetDialogState = {
  title: string;
  description: string;
  tone?: 'primary' | 'danger' | 'success' | 'warning';
  icon?: 'trash' | 'pause' | 'play' | 'publish' | 'withdraw' | 'calendar' | 'checkmark' | 'info' | 'warning';
  confirmLabel?: string;
  showCancelButton?: boolean;
  onConfirm?: () => void;
};

export function BudgetCreateScreen() {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useBudgetCreateData(token);
  const [entities, setEntities] = useState<BudgetEntity[]>([]);
  const [periodId, setPeriodId] = useState('');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [budgetName, setBudgetName] = useState('');
  const [allocations, setAllocations] = useState<BudgetFormAllocation[]>([]);
  const [expandedAllocations, setExpandedAllocations] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);
  const [expenseTypesByCategory, setExpenseTypesByCategory] = useState<Record<string, ExpenseType[]>>({});
  const [pickerTarget, setPickerTarget] = useState<{ kind: 'category'; allocationId: string } | { kind: 'type'; allocationId: string; categoryId: string } | null>(null);
  const [loadingEntities, setLoadingEntities] = useState(true);
  const [busyCategory, setBusyCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);
  const [dialog, setDialog] = useState<BudgetDialogState | null>(null);
  const periods = useMemo(() => workspace.periods.filter((period) => period.status === 'open' || period.status === 'prepared').sort((a, b) => a.year * 100 + a.month - (b.year * 100 + b.month)), [workspace.periods]);
  const selectedPeriod = periods.find((period) => period.id === periodId) ?? null;
  const existingEntities = useMemo(() => {
    if (!selectedPeriod) return new Set<string>();
    return new Set(workspace.budgets.filter((budget) => Number(budget.period_year) === selectedPeriod.year && Number(budget.period_month) === selectedPeriod.month && ['active', 'prepared'].includes(budget.status)).flatMap((budget) => budget.allocations.map((allocation) => allocation.company_unit_uuid || 'company')));
  }, [selectedPeriod, workspace.budgets]);
  const allocatedIds = useMemo(() => new Set(allocations.map((allocation) => allocation.company_unit_uuid || 'company')), [allocations]);
  const availableEntities = useMemo(() => entities.filter((entity) => !existingEntities.has(entity.company_unit_uuid || 'company') && !allocatedIds.has(entity.company_unit_uuid || 'company')), [allocatedIds, entities, existingEntities]);
  const categoryOptions = workspace.categories.map((category) => ({ value: category.id, label: category.name, description: category.description || undefined }));
  const total = allocations.reduce((sum, allocation) => sum + allocation.categories.reduce((categoryTotal, category) => categoryTotal + category.items.reduce((itemTotal, item) => itemTotal + (Number(item.budget_amount) || 0), 0), 0), 0);
  const showNotice = (title: string, description: string, tone: BudgetDialogState['tone'] = 'warning', icon: BudgetDialogState['icon'] = 'warning') => setDialog({ title, description, tone, icon, confirmLabel: 'OK', showCancelButton: false });
  const confirmDialog = () => { const action = dialog?.onConfirm; setDialog(null); action?.(); };
  const closeDialog = () => { if (dialog?.showCancelButton) setDialog(null); else confirmDialog(); };

  useEffect(() => {
    let active = true;
    if (!token) { setLoadingEntities(false); return () => { active = false; }; }
    void fetchCompanyDashboardProfile(token).then((profile) => {
      if (!active) return;
      const companyName = String(profile?.company_name || (user as any)?.company?.company_name || user?.nama || 'Company');
      const units = (profile?.units ?? []).map((unit: any) => {
        const id = String(unit.unit_uuid ?? unit.id ?? '');
        return id ? makeBudgetEntity(id, String(unit.nama_unit ?? unit.unit_name ?? unit.name ?? 'Unit'), id) : null;
      }).filter((entity): entity is BudgetEntity => Boolean(entity));
      setEntities([makeBudgetEntity('company', companyName, null), ...units]);
    }).catch(() => { if (active) setEntities([makeBudgetEntity('company', String((user as any)?.company?.company_name || user?.nama || 'Company'), null)]); }).finally(() => { if (active) setLoadingEntities(false); });
    return () => { active = false; };
  }, [token, user]);

  useEffect(() => { if (!periodId && periods.length) setPeriodId(periods.find((period) => period.status === 'open')?.id || periods[0].id); }, [periodId, periods]);
  useEffect(() => { if (!selectedEntityId && entities.length) setSelectedEntityId(entities[0].id); }, [entities, selectedEntityId]);
  useEffect(() => { if (!budgetName && selectedPeriod) setBudgetName(`Anggaran ${selectedPeriod.label || budgetPeriodLabel(selectedPeriod.month, selectedPeriod.year)}`); }, [budgetName, selectedPeriod]);

  const addAllocation = () => {
    const entity = availableEntities.find((item) => item.id === selectedEntityId);
    if (!entity) { showNotice('Alokasi tidak tersedia', 'Periode ini sudah memiliki anggaran untuk company atau unit yang dipilih.'); return; }
    const localId = `allocation-${Date.now()}`;
    setAllocations((previous) => [...previous, { local_id: localId, name: entity.name, company_unit_uuid: entity.company_unit_uuid, categories: [] }]);
    setExpandedAllocations((previous) => new Set(previous).add(localId));
    setSelectedEntityId(availableEntities.find((item) => item.id !== entity.id)?.id ?? '');
  };

  const addCategory = async (allocationId: string, categoryId: string) => {
    if (!token || !categoryId) return;
    const allocation = allocations.find((item) => item.local_id === allocationId);
    if (!allocation || allocation.categories.some((item) => item.category_id === categoryId)) return;
    setBusyCategory(`${allocationId}:${categoryId}`);
    try {
      const category = workspace.categories.find((item) => item.id === categoryId);
      const types = await fetchExpenseTypes(token, categoryId);
      if (!types.length) { showNotice('Jenis belum tersedia', 'Kategori ini belum memiliki jenis pengeluaran.'); return; }
      const group: BudgetFormCategory = { category_id: categoryId, category_name: category?.name || 'Kategori', items: [] };
      setExpenseTypesByCategory((previous) => ({ ...previous, [categoryId]: types }));
      setAllocations((previous) => previous.map((item) => item.local_id === allocationId ? { ...item, categories: [...item.categories, group] } : item));
      setExpandedCategories((previous) => new Set(previous).add(`${allocationId}:${categoryId}`));
    } catch (cause) { showNotice('Jenis gagal dimuat', cause instanceof Error ? cause.message : 'Coba lagi.', 'danger', 'info'); }
    finally { setBusyCategory(''); }
  };

  const addType = (allocationId: string, categoryId: string, typeId: string) => {
    const type = expenseTypesByCategory[categoryId]?.find((item) => item.id === typeId);
    if (!type) return;
    setAllocations((previous) => previous.map((allocation) => allocation.local_id !== allocationId ? allocation : ({
      ...allocation,
      categories: allocation.categories.map((category) => category.category_id !== categoryId || category.items.some((item) => item.expense_type_id === typeId) ? category : ({
        ...category,
        items: [...category.items, { expense_category_id: categoryId, expense_category_name: category.category_name, expense_type_id: type.id, expense_type_name: type.name, expense_type_description: type.description, budget_amount: '', note: '' }],
      })),
    })));
    setEditingItemKey(`${allocationId}:${categoryId}:${typeId}`);
  };

  const removeType = (allocationId: string, categoryId: string, typeId: string) => {
    setAllocations((previous) => previous.map((allocation) => allocation.local_id !== allocationId ? allocation : ({
      ...allocation,
      categories: allocation.categories.map((category) => category.category_id !== categoryId ? category : ({ ...category, items: category.items.filter((item) => item.expense_type_id !== typeId) })),
    })));
    setEditingItemKey((current) => current === `${allocationId}:${categoryId}:${typeId}` ? null : current);
  };

  const removeCategory = (allocationId: string, categoryId: string) => {
    setAllocations((previous) => previous.map((allocation) => allocation.local_id !== allocationId ? allocation : ({ ...allocation, categories: allocation.categories.filter((category) => category.category_id !== categoryId) })));
    setExpandedCategories((previous) => { const next = new Set(previous); next.delete(`${allocationId}:${categoryId}`); return next; });
  };

  const toggleExpanded = (setter: Dispatch<SetStateAction<Set<string>>>, key: string) => {
    setter((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const patchItem = (allocationId: string, categoryId: string, typeId: string, patch: Partial<Pick<BudgetFormItem, 'budget_amount' | 'note'>>) => setAllocations((previous) => previous.map((allocation) => allocation.local_id !== allocationId ? allocation : ({ ...allocation, categories: allocation.categories.map((category) => category.category_id !== categoryId ? category : ({ ...category, items: category.items.map((item) => item.expense_type_id === typeId ? { ...item, ...patch } : item) })) })));

  const pickerOptions: AppSelectOption[] = pickerTarget?.kind === 'category'
    ? categoryOptions.filter((option) => !allocations.find((item) => item.local_id === pickerTarget.allocationId)?.categories.some((category) => category.category_id === option.value))
    : pickerTarget?.kind === 'type'
      ? (expenseTypesByCategory[pickerTarget.categoryId] ?? [])
        .filter((type) => !allocations.find((item) => item.local_id === pickerTarget.allocationId)?.categories.find((category) => category.category_id === pickerTarget.categoryId)?.items.some((item) => item.expense_type_id === type.id))
        .map((type) => ({ value: type.id, label: type.name, description: type.description || undefined }))
      : [];
  const pickerCategoryName = pickerTarget?.kind === 'type'
    ? allocations.find((item) => item.local_id === pickerTarget.allocationId)?.categories.find((category) => category.category_id === pickerTarget.categoryId)?.category_name
    : undefined;
  const selectPickerOption = (value: string) => {
    const target = pickerTarget;
    setPickerTarget(null);
    if (!target) return;
    if (target.kind === 'category') void addCategory(target.allocationId, value);
    else addType(target.allocationId, target.categoryId, value);
  };

  const copyTemplate = async (sourceId: string) => {
    if (!token || !sourceId) return;
    setCopying(true);
    try {
      const template = await fetchBudgetTemplate(token, sourceId);
      const next = template.map((allocation, index) => {
        const groups = new Map<string, BudgetFormCategory>();
        for (const item of allocation.items ?? []) {
          const categoryId = String(item.expense_category_id ?? '');
          if (!categoryId) continue;
          const category = workspace.categories.find((row) => row.id === categoryId);
          const group = groups.get(categoryId) ?? { category_id: categoryId, category_name: String(item.expense_category_name || category?.name || 'Kategori'), items: [] };
          group.items.push({ expense_category_id: categoryId, expense_category_name: group.category_name, expense_type_id: String(item.expense_type_id ?? ''), expense_type_name: String(item.expense_type_name ?? 'Jenis pengeluaran'), expense_type_description: item.expense_type_description, budget_amount: String(Number(item.budget_amount ?? 0)), note: String(item.note ?? '') });
          groups.set(categoryId, group);
        }
        return { local_id: `template-${index}-${Date.now()}`, name: allocation.name, company_unit_uuid: allocation.company_unit_uuid ?? null, categories: [...groups.values()] };
      });
      const typeCategoryIds = [...new Set(next.flatMap((allocation) => allocation.categories.map((category) => category.category_id)))];
      const typeEntries = await Promise.all(typeCategoryIds.map(async (categoryId) => {
        try { return [categoryId, await fetchExpenseTypes(token, categoryId)] as const; }
        catch { return [categoryId, [] as ExpenseType[]] as const; }
      }));
      setExpenseTypesByCategory((previous) => ({ ...previous, ...Object.fromEntries(typeEntries) }));
      setExpandedAllocations(new Set(next.map((allocation) => allocation.local_id)));
      setExpandedCategories(new Set(next.flatMap((allocation) => allocation.categories.map((category) => `${allocation.local_id}:${category.category_id}`))));
      setAllocations(next);
    } catch (cause) { showNotice('Template gagal dimuat', cause instanceof Error ? cause.message : 'Anggaran sumber tidak dapat disalin.', 'danger', 'info'); }
    finally { setCopying(false); }
  };

  const submit = async () => {
    if (!token || !selectedPeriod) { showNotice('Periode diperlukan', 'Pilih periode yang masih terbuka atau disiapkan.'); return; }
    const payloadAllocations = createBudgetPayload(allocations);
    if (!payloadAllocations.length) { showNotice('Rincian belum diisi', 'Tambahkan alokasi dan isi nominal lebih dari nol pada minimal satu item.'); return; }
    setSaving(true);
    try { await createBudget(token, { name: budgetName.trim() || `Anggaran ${budgetPeriodLabel(selectedPeriod.month, selectedPeriod.year)}`, accounting_period_id: selectedPeriod.id, allocations: payloadAllocations }); setDialog({ title: 'Anggaran Tersimpan', description: 'Anggaran dibuat sebagai draft.', tone: 'success', icon: 'checkmark', confirmLabel: 'OK', showCancelButton: false, onConfirm: () => router.replace('/dashboard/company/keuangan/anggaran' as any) }); }
    catch (cause) { showNotice('Gagal menyimpan anggaran', cause instanceof Error ? cause.message : 'Coba lagi.', 'danger', 'info'); }
    finally { setSaving(false); }
  };

  return <BudgetModuleLayout title="Tambah Anggaran" subtitle="Susun anggaran berdasarkan periode dan alokasi." backToBudget stickyFooter={<AppStickyActionCard style={styles.stickyAction}>
      <View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Total anggaran</Text><Text style={[styles.stickyTotal, { color: palette.primary }]}>{formatBudgetCurrency(total)}</Text></View>
      <AppButton accessibilityLabel="Simpan sebagai draft" loading={saving} disabled={!periodId || total <= 0} onPress={() => void submit()} size="small" style={styles.stickySubmit}><View style={styles.stickyButtonContent}><SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.stickyButtonText, { color: palette.primaryForeground }]}>Simpan draft</Text></View></AppButton>
    </AppStickyActionCard>}>
    {workspace.loading || loadingEntities ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat periode, kategori, dan unit…</Text></View> : workspace.error ? <AppEmptyState title="Data anggaran belum tersedia" description={workspace.error} /> : <>
      <View style={styles.formSection}>
        <View style={styles.sectionHeading}>
          <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /></View>
          <View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Informasi Anggaran</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Atur periode, nama, dan sumber anggaran.</Text></View>
        </View>
        <AppSearchableSelect label="Periode anggaran" labelStyle={styles.fieldLabel} required value={periodId} options={periods.map((period) => ({ value: period.id, label: period.label || budgetPeriodLabel(period.month, period.year), description: period.status }))} onValueChange={setPeriodId} placeholder="Pilih periode" emptyMessage="Tidak ada periode yang dapat dianggarkan." />
        <AppTextInput label="Nama anggaran" labelStyle={styles.fieldLabel} value={budgetName} onChangeText={setBudgetName} placeholder="Nama anggaran" />
        <AppSearchableSelect label="Salin dari anggaran" labelStyle={styles.fieldLabel} value="" options={workspace.budgets.map((budget) => ({ value: budget.id, label: budget.name || 'Anggaran', description: budgetPeriodLabel(budget.period_month, budget.period_year) }))} onValueChange={(value) => void copyTemplate(value)} placeholder="Tidak menyalin template" emptyMessage="Belum ada anggaran sumber." />
      </View>
      <View style={styles.allocationSection}>
        <View style={styles.sectionHeading}>
          <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.stack.3d.up', android: 'layers', web: 'layers' }} size={16} tintColor={palette.primary} /></View>
          <View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Alokasi Anggaran</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Pilih company atau unit yang menerima alokasi.</Text></View>
        </View>
        <View style={styles.entityPicker}>
          <AppSearchableSelect label="Company atau unit" labelStyle={styles.fieldLabel} value={selectedEntityId} options={availableEntities.map((entity) => ({ value: entity.id, label: entity.name, disabled: existingEntities.has(entity.company_unit_uuid || 'company') }))} onValueChange={setSelectedEntityId} placeholder="Pilih company/unit" emptyMessage="Semua alokasi periode ini sudah memiliki anggaran." disabled={!availableEntities.length} />
          <View style={styles.addAllocationRow}><AppButton accessibilityLabel="Tambah alokasi" size="small" variant="outline" disabled={!availableEntities.length} onPress={addAllocation} style={styles.addAllocationButton}><View style={styles.addAllocationContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primary} /><Text style={[styles.addAllocationLabel, { color: palette.primary }]}>Alokasi</Text></View></AppButton></View>
        </View>
      </View>
      {copying ? <View style={styles.inlineLoading}><ActivityIndicator size="small" color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Menyalin template…</Text></View> : null}
      {allocations.length ? <View style={styles.listSectionHeading}><View style={[styles.listSectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'view_list', web: 'view_list' }} size={15} tintColor={palette.primary} /></View><View style={styles.sectionCopy}><Text style={[styles.listSectionTitle, { color: tokens.foreground }]}>Daftar Alokasi</Text><Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>{allocations.length} alokasi disusun</Text></View></View> : null}
      {allocations.length ? allocations.map((allocation) => {
        const allocationExpanded = expandedAllocations.has(allocation.local_id);
        const allocationTotal = allocation.categories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => itemSum + (Number(item.budget_amount) || 0), 0), 0);
        const availableCategories = categoryOptions.filter((option) => !allocation.categories.some((category) => category.category_id === option.value));
        return <View key={allocation.local_id} style={[styles.allocation, { borderBottomColor: tokens.borderSoft }]}>
          <View style={styles.allocationHeader}>
            <AppIconButton label={`${allocationExpanded ? 'Tutup' : 'Buka'} alokasi ${allocation.name}`} hint="Tampilkan atau sembunyikan kategori alokasi" variant="ghost" size="small" onPress={() => toggleExpanded(setExpandedAllocations, allocation.local_id)} style={styles.chevronButton}>
              <SymbolView name={allocationExpanded ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' } : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
            </AppIconButton>
            <View style={[styles.allocationIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'domain', web: 'domain' }} size={16} tintColor={palette.primary} /></View>
            <Pressable accessibilityRole="button" accessibilityLabel={`${allocationExpanded ? 'Tutup' : 'Buka'} alokasi ${allocation.name}`} onPress={() => toggleExpanded(setExpandedAllocations, allocation.local_id)} style={styles.allocationCopy}>
              <Text numberOfLines={1} style={[styles.allocationName, { color: tokens.foreground }]}>{allocation.name}</Text>
              <Text style={[styles.caption, { color: tokens.textSoft }]}>{allocation.categories.length} Kategori  |  {formatBudgetCurrency(allocationTotal)}</Text>
            </Pressable>
            <AppIconButton label={`Hapus alokasi ${allocation.name}`} hint="Hapus alokasi ini dari anggaran" variant="ghost" size="small" onPress={() => setDialog({ title: 'Hapus alokasi?', description: `Alokasi “${allocation.name}” dan semua rinciannya akan dihapus dari draft.`, tone: 'danger', icon: 'trash', confirmLabel: 'Hapus', showCancelButton: true, onConfirm: () => setAllocations((previous) => previous.filter((item) => item.local_id !== allocation.local_id)) })} style={styles.deleteIconButton}>
              <SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={15} tintColor={palette.danger} />
            </AppIconButton>
          </View>
          {allocationExpanded ? <View style={styles.allocationContent}>
            {busyCategory.startsWith(`${allocation.local_id}:`) ? <View style={[styles.inlineLoading, styles.categoryIndent]}><ActivityIndicator size="small" color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat jenis pengeluaran…</Text></View> : null}
            {allocation.categories.length ? <View style={[styles.categoryList, styles.categoryIndent]}>{allocation.categories.map((category, categoryIndex) => {
              const categoryKey = `${allocation.local_id}:${category.category_id}`;
              const categoryExpanded = expandedCategories.has(categoryKey);
              const selectedTypeIds = new Set(category.items.map((item) => item.expense_type_id));
              const categoryTotal = category.items.reduce((sum, item) => sum + (Number(item.budget_amount) || 0), 0);
              const availableTypes = (expenseTypesByCategory[category.category_id] ?? []).filter((type) => !selectedTypeIds.has(type.id));
              return <View key={category.category_id} style={[styles.categorySection, { borderBottomColor: tokens.borderSoft }, categoryIndex === allocation.categories.length - 1 && styles.lastCategory]}>
                <View style={styles.categoryHeader}>
                  <AppIconButton label={`${categoryExpanded ? 'Tutup' : 'Buka'} kategori ${category.category_name}`} hint="Tampilkan atau sembunyikan jenis pengeluaran" variant="ghost" size="small" onPress={() => toggleExpanded(setExpandedCategories, categoryKey)} style={styles.chevronButton}>
                    <SymbolView name={categoryExpanded ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' } : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
                  </AppIconButton>
                  <View style={[styles.categoryIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }} size={14} tintColor={palette.primary} /></View>
                  <Pressable accessibilityRole="button" onPress={() => toggleExpanded(setExpandedCategories, categoryKey)} style={styles.categoryCopy}>
                    <Text numberOfLines={1} style={[styles.categoryTitle, { color: tokens.foreground }]}>{category.category_name}</Text>
                    <Text style={[styles.caption, { color: tokens.textSoft }]}>{category.items.length} Jenis  |  {formatBudgetCurrency(categoryTotal)}</Text>
                  </Pressable>
                  <AppIconButton label={`Hapus kategori ${category.category_name}`} hint="Hapus kategori ini dari alokasi" variant="ghost" size="small" onPress={() => setDialog({ title: 'Hapus kategori?', description: `Kategori “${category.category_name}” dan semua jenis di dalamnya akan dihapus dari alokasi.`, tone: 'danger', icon: 'trash', confirmLabel: 'Hapus', showCancelButton: true, onConfirm: () => removeCategory(allocation.local_id, category.category_id) })} style={styles.deleteIconButton}>
                    <SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={14} tintColor={palette.danger} />
                  </AppIconButton>
                </View>
                {categoryExpanded ? <View style={[styles.categoryContent, { borderLeftColor: tokens.borderSoft }]}>
                  {busyCategory === `${allocation.local_id}:${category.category_id}` ? <View style={styles.inlineLoading}><ActivityIndicator size="small" color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat pilihan jenis…</Text></View> : null}
                  {category.items.length ? <View style={styles.typeList}>{category.items.map((item, itemIndex) => {
                    const itemKey = `${allocation.local_id}:${category.category_id}:${item.expense_type_id}`;
                    const itemEditing = editingItemKey === itemKey;
                    const amountSummary = item.budget_amount ? formatBudgetCurrency(Number(item.budget_amount)) : '';
                    const noteSummary = item.note.trim();
                    const summaryText = amountSummary && noteSummary
                      ? `${amountSummary} | ${noteSummary}`
                      : `Nilai ${amountSummary || '-'} | Catatan ${noteSummary || '-'}`;
                    return <View key={item.expense_type_id} style={[styles.typeRow, { borderBottomColor: tokens.borderSoft }, itemIndex === category.items.length - 1 && styles.lastCategory]}>
                      <View style={styles.typeHeader}><View style={[styles.typeDot, { backgroundColor: palette.primary }]} /><View style={styles.typeCopy}><Text style={[styles.typeTitle, { color: tokens.foreground }]}>{item.expense_type_name}</Text></View><AppIconButton label={`Hapus jenis ${item.expense_type_name}`} hint="Hapus jenis ini dari kategori" variant="ghost" size="small" onPress={() => setDialog({ title: 'Hapus jenis?', description: `Jenis “${item.expense_type_name}” dan nominal serta catatannya akan dihapus.`, tone: 'danger', icon: 'trash', confirmLabel: 'Hapus', showCancelButton: true, onConfirm: () => removeType(allocation.local_id, category.category_id, item.expense_type_id) })} style={styles.deleteIconButton}><SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={13} tintColor={palette.danger} /></AppIconButton></View>
                      <Pressable accessibilityRole="button" accessibilityLabel={`${itemEditing ? 'Tutup' : 'Edit'} nominal dan catatan ${item.expense_type_name}`} accessibilityState={{ expanded: itemEditing }} onPress={() => setEditingItemKey((current) => current === itemKey ? null : itemKey)} style={[styles.itemSummary, { backgroundColor: tokens.surfaceSoft }]}>
                        <SymbolView name={itemEditing ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' } : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={palette.primary} />
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.itemSummaryText, { color: tokens.textSoft }]}>{summaryText}</Text>
                      </Pressable>
                      {itemEditing ? <View style={styles.itemFields}>
                        <AppTextInput label="Nominal" labelStyle={styles.fieldLabel} value={item.budget_amount ? Number(item.budget_amount).toLocaleString('id-ID') : ''} onChangeText={(value) => patchItem(allocation.local_id, category.category_id, item.expense_type_id, { budget_amount: value.replace(/[^\d]/g, '') })} keyboardType="number-pad" textAlign="right" placeholder="0" />
                        <AppTextArea label="Catatan" labelStyle={styles.fieldLabel} value={item.note} onChangeText={(value) => patchItem(allocation.local_id, category.category_id, item.expense_type_id, { note: value })} minHeight={58} />
                      </View> : null}
                    </View>;
                  })}</View> : null}
                  {availableTypes.length ? <View style={styles.pickerActionRow}><AppButton accessibilityLabel={`Pilih jenis pengeluaran untuk ${category.category_name}`} size="small" variant="outline" disabled={busyCategory === `${allocation.local_id}:${category.category_id}`} onPress={() => setPickerTarget({ kind: 'type', allocationId: allocation.local_id, categoryId: category.category_id })} style={styles.pickerActionButton}><View style={styles.addAllocationContent}><SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={13} tintColor={palette.primary} /><Text style={[styles.pickerActionLabel, { color: palette.primary }]}>Pilih Jenis</Text></View></AppButton></View> : <Text style={[styles.typeEmpty, { color: tokens.textSoft }]}>{category.items.length ? 'Semua jenis pada kategori ini sudah dipilih.' : 'Belum ada jenis pengeluaran yang tersedia.'}</Text>}
                </View> : null}
              </View>;
            })}</View> : <Text style={[styles.categoryEmpty, styles.categoryIndent, { color: tokens.textSoft }]}>Pilih kategori untuk menentukan jenis pengeluaran yang akan dianggarkan.</Text>}
            {availableCategories.length ? <View style={[styles.categoryActionRow, styles.categoryIndent]}><AppButton accessibilityLabel={`Tambah kategori pengeluaran untuk ${allocation.name}`} size="small" variant="outline" disabled={Boolean(busyCategory)} onPress={() => setPickerTarget({ kind: 'category', allocationId: allocation.local_id })} style={styles.pickerActionButton}><View style={styles.addAllocationContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={12} tintColor={palette.primary} /><Text style={[styles.pickerActionLabel, { color: palette.primary }]}>Kategori</Text></View></AppButton></View> : <Text style={[styles.categoryEmpty, styles.categoryIndent, { color: tokens.textSoft }]}>Semua kategori sudah dipilih untuk alokasi ini.</Text>}
          </View> : null}
        </View>;
      }) : <AppEmptyState title="Belum ada alokasi" description="Pilih company atau unit usaha untuk mulai menyusun anggaran." />}
    </>}
    <AppBottomSheet visible={Boolean(pickerTarget)} onClose={() => setPickerTarget(null)} title={pickerTarget?.kind === 'category' ? 'Pilih Kategori Pengeluaran' : 'Pilih Jenis Pengeluaran'} subtitle={pickerTarget?.kind === 'type' ? `Kategori: ${pickerCategoryName || 'Pengeluaran'}` : 'Pilih satu kategori untuk alokasi ini.'} scrollable maxHeight="78%">
      <AppSearchableOptionList
        key={`${pickerTarget?.kind ?? 'closed'}:${pickerTarget?.kind === 'type' ? pickerTarget.categoryId : pickerTarget?.allocationId ?? ''}`}
        options={pickerOptions}
        onValueChange={selectPickerOption}
        searchPlaceholder={pickerTarget?.kind === 'type' ? 'Cari jenis pengeluaran…' : 'Cari kategori pengeluaran…'}
        emptyMessage={pickerTarget?.kind === 'type' ? 'Semua jenis pada kategori ini sudah dipilih.' : 'Semua kategori sudah dipilih.'}
        density="compact"
      />
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} confirmLabel={dialog?.confirmLabel ?? 'OK'} cancelLabel="Batal" showCancelButton={dialog?.showCancelButton ?? false} tone={dialog?.tone ?? 'primary'} icon={dialog?.icon ?? 'info'} onClose={closeDialog} onConfirm={confirmDialog} />
  </BudgetModuleLayout>;
}

const styles = StyleSheet.create({ stickyAction: { justifyContent: 'space-between', paddingHorizontal: 9 }, stickyCopy: { flex: 1, gap: 2 }, stickyTotal: { fontSize: 11, fontWeight: '900' }, stickySubmit: { minHeight: 35, paddingHorizontal: 10, borderRadius: 7 }, stickyButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, stickyButtonText: { fontSize: 8, fontWeight: '800' }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, inlineLoading: { flexDirection: 'row', alignItems: 'center', gap: 7 }, caption: { fontSize: 8 }, fieldLabel: { fontSize: 10, lineHeight: 14 }, formSection: { gap: 8 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 1 }, sectionIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, sectionDescription: { fontSize: 8, lineHeight: 12 }, allocationSection: { gap: 7 }, entityPicker: { gap: 7 }, addAllocationRow: { flexDirection: 'row', justifyContent: 'flex-end' }, addAllocationButton: { minHeight: 30, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7 }, addAllocationContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, addAllocationLabel: { fontSize: 9, lineHeight: 13, fontWeight: '800' }, pickerActionRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 3 }, categoryActionRow: { flexDirection: 'row', justifyContent: 'flex-start', paddingTop: 3 }, categoryIndent: { marginLeft: 14 }, pickerActionButton: { minHeight: 29, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 }, pickerActionLabel: { fontSize: 10, lineHeight: 13, fontWeight: '800' }, listSectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 1 }, listSectionIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, listSectionTitle: { fontSize: 10, fontWeight: '900' }, allocation: { paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth }, allocationHeader: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 0, paddingVertical: 8 }, allocationIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, allocationCopy: { flex: 1, minWidth: 0, gap: 2 }, allocationName: { fontSize: 10, fontWeight: '900' }, chevronButton: { width: 27, minWidth: 27, height: 27, minHeight: 27, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 8 }, deleteIconButton: { width: 27, minWidth: 27, height: 27, minHeight: 27, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 8 }, allocationContent: { gap: 6, paddingHorizontal: 0, paddingTop: 3, paddingBottom: 8 }, categoryEmpty: { paddingHorizontal: 4, paddingVertical: 7, fontSize: 8, lineHeight: 12 }, categoryList: { marginTop: 0 }, categorySection: { borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 3 }, lastCategory: { borderBottomWidth: 0 }, categoryHeader: { minHeight: 41, flexDirection: 'row', alignItems: 'center', gap: 5 }, categoryIcon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, categoryCopy: { flex: 1, minWidth: 0, gap: 2, paddingVertical: 3 }, categoryTitle: { fontSize: 9, fontWeight: '800' }, categoryContent: { marginLeft: 52, marginTop: 0, paddingLeft: 9, borderLeftWidth: 2, gap: 5 }, typeEmpty: { paddingVertical: 5, fontSize: 8, lineHeight: 12 }, typeList: { gap: 0 }, typeRow: { gap: 2, paddingVertical: 5, borderBottomWidth: StyleSheet.hairlineWidth }, typeHeader: { minHeight: 27, flexDirection: 'row', alignItems: 'center', gap: 5 }, typeDot: { width: 5, height: 5, borderRadius: 3 }, typeCopy: { flex: 1, minWidth: 0, gap: 2 }, typeTitle: { fontSize: 9, fontWeight: '800' }, itemSummary: { minHeight: 28, flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 8, borderRadius: 7, paddingHorizontal: 7, paddingVertical: 5 }, itemSummaryText: { flex: 1, minWidth: 0, fontSize: 8, lineHeight: 12 }, itemFields: { gap: 6, paddingTop: 1 } });
