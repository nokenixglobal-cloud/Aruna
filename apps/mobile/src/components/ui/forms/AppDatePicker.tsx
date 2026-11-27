//=====================================================
//apps\mobile\src\components\ui\forms\AppDatePicker.tsx
//=====================================================
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';
import { FormFieldShell } from './FormFieldShell';

export type AppDatePickerProps = { label?: string; value?: string; onChange: (value: string) => void; placeholder?: string; minDate?: string; maxDate?: string; disabled?: boolean; required?: boolean; containerStyle?: StyleProp<ViewStyle>; labelStyle?: StyleProp<TextStyle> };
type PickerView = 'days' | 'months' | 'years';
const MONTHS = Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2024, index, 1)));

/** Theme-aware date picker with fast month/year navigation. Values use YYYY-MM-DD. */
export function AppDatePicker({ label = 'Tanggal', value, onChange, placeholder = 'Pilih tanggal', minDate, maxDate, disabled = false, required = false, containerStyle, labelStyle }: AppDatePickerProps) {
  const { palette, tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => parseDate(value) ?? new Date());
  const [view, setView] = useState<PickerView>('days');
  const [yearPageStart, setYearPageStart] = useState(() => Math.floor((parseDate(value)?.getFullYear() ?? new Date().getFullYear()) / 12) * 12);
  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  }, [month]);
  const years = useMemo(() => Array.from({ length: 12 }, (_, index) => yearPageStart + index), [yearPageStart]);
  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(month);
  const selected = value ? formatDate(value) : '';
  const todayKey = dateKey(new Date());

  const openPicker = () => {
    const current = parseDate(value) ?? new Date();
    setMonth(current);
    setYearPageStart(Math.floor(current.getFullYear() / 12) * 12);
    setView('days');
    setOpen(true);
  };
  const shiftMonth = (amount: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  const shiftPeriod = (amount: number) => {
    if (view === 'years') setYearPageStart((current) => current + amount * 12);
    else shiftMonth(view === 'months' ? amount * 12 : amount);
  };
  const chooseMonth = (index: number) => { setMonth((current) => new Date(current.getFullYear(), index, 1)); setView('days'); };
  const chooseYear = (year: number) => { setMonth((current) => new Date(year, current.getMonth(), 1)); setYearPageStart(Math.floor(year / 12) * 12); setView('days'); };
  const select = (day: number) => {
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if ((minDate && key < minDate) || (maxDate && key > maxDate)) return;
    onChange(key);
    setOpen(false);
  };

  return <>
    <FormFieldShell label={label} required={required} labelStyle={labelStyle}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${selected || placeholder}`} accessibilityState={{ disabled, expanded: open }} disabled={disabled} onPress={openPicker} style={[styles.trigger, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft, opacity: disabled ? 0.58 : 1 }, containerStyle]}>
        <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={16} tintColor={palette.primary} />
        <Text numberOfLines={1} style={[styles.triggerText, { color: selected ? tokens.inputText : tokens.inputPlaceholder }]}>{selected || placeholder}</Text>
        <View style={styles.triggerChevron}><SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={16} tintColor={tokens.textSoft} /></View>
      </Pressable>
    </FormFieldShell>
    <AppBottomSheet visible={open} onClose={() => setOpen(false)} title={`Pilih ${label.toLowerCase()}`} subtitle="Pilih tanggal, bulan, atau tahun." maxHeight="78%" sheetStyle={styles.sheet}>
      <View style={styles.calendar}>
        <View style={styles.monthRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Periode sebelumnya" onPress={() => shiftPeriod(-1)} style={[styles.monthArrow, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }} size={16} tintColor={tokens.foreground} /></Pressable>
          <View style={styles.periodGroup}>
            <Pressable accessibilityRole="button" accessibilityLabel="Pilih bulan" onPress={() => setView('months')} style={[styles.periodButton, view === 'months' && { backgroundColor: tokens.primarySoft }]}><Text style={[styles.periodText, { color: view === 'months' ? palette.primary : tokens.foreground }]}>{monthLabel}</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Pilih tahun" onPress={() => { setYearPageStart(Math.floor(month.getFullYear() / 12) * 12); setView('years'); }} style={[styles.periodButton, view === 'years' && { backgroundColor: tokens.primarySoft }]}><Text style={[styles.periodText, { color: view === 'years' ? palette.primary : tokens.foreground }]}>{month.getFullYear()}</Text></Pressable>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Periode berikutnya" onPress={() => shiftPeriod(1)} style={[styles.monthArrow, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={16} tintColor={tokens.foreground} /></Pressable>
        </View>

        {view === 'days' && <View style={styles.grid}>
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => <Text key={day} style={[styles.weekday, { color: tokens.textSoft }]}>{day}</Text>)}
          {cells.map((day, index) => {
            if (day == null) return <View key={`blank-${index}`} style={styles.dayCell} />;
            const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = key === value;
            const isToday = key === todayKey;
            const isDisabled = Boolean((minDate && key < minDate) || (maxDate && key > maxDate));
            return <Pressable key={key} accessibilityRole="button" accessibilityLabel={key} accessibilityState={{ selected: isSelected, disabled: isDisabled }} disabled={isDisabled} onPress={() => select(day)} style={[styles.dayCell, isSelected && { backgroundColor: palette.primary }, !isSelected && isToday && { borderColor: palette.primary, borderWidth: 1 }, isDisabled && styles.dayDisabled]}><Text style={[styles.dayText, { color: isSelected ? palette.primaryForeground : isDisabled ? tokens.textMuted : tokens.foreground }, !isSelected && isToday && { color: palette.primary, fontWeight: '900' }]}>{day}</Text></Pressable>;
          })}
        </View>}

        {view === 'months' && <View style={styles.quickGrid}>{MONTHS.map((name, index) => {
          const start = `${month.getFullYear()}-${String(index + 1).padStart(2, '0')}-01`;
          const end = dateKey(new Date(month.getFullYear(), index + 1, 0));
          const isDisabled = Boolean((minDate && end < minDate) || (maxDate && start > maxDate));
          const isSelected = month.getMonth() === index;
          return <Pressable key={name} accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: isSelected, disabled: isDisabled }} disabled={isDisabled} onPress={() => chooseMonth(index)} style={[styles.quickCell, isSelected && { backgroundColor: palette.primary }, isDisabled && styles.dayDisabled]}><Text numberOfLines={1} style={[styles.quickText, { color: isSelected ? palette.primaryForeground : tokens.foreground, textTransform: 'capitalize' }]}>{name}</Text></Pressable>;
        })}</View>}

        {view === 'years' && <View style={styles.quickGrid}>{years.map((year) => {
          const minYear = minDate ? parseDate(minDate)?.getFullYear() : undefined;
          const maxYear = maxDate ? parseDate(maxDate)?.getFullYear() : undefined;
          const isDisabled = Boolean((minYear && year < minYear) || (maxYear && year > maxYear));
          const isSelected = year === month.getFullYear();
          return <Pressable key={year} accessibilityRole="button" accessibilityLabel={String(year)} accessibilityState={{ selected: isSelected, disabled: isDisabled }} disabled={isDisabled} onPress={() => chooseYear(year)} style={[styles.quickCell, isSelected && { backgroundColor: palette.primary }, isDisabled && styles.dayDisabled]}><Text style={[styles.quickText, { color: isSelected ? palette.primaryForeground : tokens.foreground }]}>{year}</Text></Pressable>;
        })}</View>}

        <Pressable accessibilityRole="button" onPress={() => {
          const today = dateKey(new Date());
          if ((!minDate || today >= minDate) && (!maxDate || today <= maxDate)) { setMonth(new Date()); onChange(today); setOpen(false); }
        }} style={[styles.todayButton, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.todayText, { color: palette.primary }]}>Pilih hari ini</Text></Pressable>
      </View>
    </AppBottomSheet>
  </>;
}

function parseDate(value?: string) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  const result = new Date(year, month - 1, day);
  return Number.isNaN(result.getTime()) ? null : result;
}
function dateKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function formatDate(value: string) {
  const date = parseDate(value);
  return date ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date) : '';
}

const styles = StyleSheet.create({
  trigger: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 10 },
  triggerText: { flex: 1, minWidth: 0, fontSize: 12, fontWeight: '600' },
  triggerChevron: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  sheet: { paddingHorizontal: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  calendar: { gap: 13 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  monthArrow: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  periodGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  periodButton: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 7, paddingHorizontal: 8 },
  periodText: { fontSize: 12, fontWeight: '800', textTransform: 'capitalize' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  weekday: { width: `${100 / 7}%`, height: 29, textAlign: 'center', textAlignVertical: 'center', fontSize: 8, fontWeight: '800' },
  dayCell: { width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  dayText: { fontSize: 10, fontWeight: '600' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quickCell: { width: '31.5%', minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8, paddingHorizontal: 4 },
  quickText: { fontSize: 10, fontWeight: '700' },
  dayDisabled: { opacity: 0.3 },
  todayButton: { minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  todayText: { fontSize: 9, fontWeight: '800' },
});
