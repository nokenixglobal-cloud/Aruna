//===========================================================
//apps\mobile\src\components\ui\forms\AppSearchableSelect.tsx
//===========================================================

import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppTextInput } from './AppTextInput';
import { FormFieldShell } from './FormFieldShell';

export type AppSelectOption = { label: string; value: string; description?: string; disabled?: boolean };
export type AppSearchableSelectProps = {
  label?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  options: AppSelectOption[];
  value?: string | null;
  onValueChange: (value: string, option: AppSelectOption) => void;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  clearAction?: { label: string; onPress: () => void };
  trailingAction?: { label: string; icon: ReactNode; onPress: () => void };
  leading?: ReactNode;
};

export type AppSearchableOptionListProps = {
  options: AppSelectOption[];
  value?: string | null;
  onValueChange: (value: string, option: AppSelectOption) => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
  optionActionLabel?: (option: AppSelectOption) => string | undefined;
  optionActionIcon?: ReactNode;
  onOptionAction?: (value: string, option: AppSelectOption) => void;
  density?: 'default' | 'compact';
  showSearchInput?: boolean;
};

/** Searchable option list shared by searchable selects and hierarchical pickers. */
export function AppSearchableOptionList({
  options,
  value,
  onValueChange,
  searchPlaceholder = 'Cari pilihan...',
  emptyMessage = 'Tidak ada pilihan yang cocok.',
  optionActionLabel,
  optionActionIcon,
  onOptionAction,
  density = 'default',
  showSearchInput = true,
}: AppSearchableOptionListProps) {
  const { palette, tokens } = useTheme();
  const [search, setSearch] = useState('');
  const filteredOptions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    if (!query) return options;
    return options.filter((option) => `${option.label} ${option.description ?? ''}`.toLocaleLowerCase('id-ID').includes(query));
  }, [options, search]);

  return (
    <View style={[styles.sheetContent, density === 'compact' && styles.compactSheetContent]}>
      {showSearchInput && <AppTextInput
        value={search}
        onChangeText={setSearch}
        placeholder={searchPlaceholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        density="compact"
        leading={<Text style={{ color: tokens.textSoft }}>⌕</Text>}
        trailing={search ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')} hitSlop={9}><Text style={{ color: tokens.textSoft, fontSize: 18 }}>×</Text></Pressable> : undefined}
      />}
      <View style={[styles.options, density === 'compact' && styles.compactOptions]}>
        {filteredOptions.length === 0
          ? <Text style={[styles.empty, { color: tokens.textSoft }]}>{emptyMessage}</Text>
          : filteredOptions.map((option) => {
            const isSelected = option.value === value;
            const actionLabel = optionActionLabel?.(option);
            return <View key={option.value} style={[styles.option, density === 'compact' && styles.compactOption, { borderBottomColor: tokens.borderSoft, backgroundColor: isSelected ? tokens.primarySoft : 'transparent' }]}>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: isSelected, disabled: option.disabled }} disabled={option.disabled} onPress={() => onValueChange(option.value, option)} style={({ pressed }) => [styles.optionCopy, { opacity: option.disabled ? 0.5 : pressed ? 0.72 : 1 }]}>
                <Text numberOfLines={1} style={[styles.optionTitle, density === 'compact' && styles.compactOptionTitle, { color: isSelected ? palette.primary : tokens.foreground }]}>{option.label}</Text>
                {!!option.description && <Text numberOfLines={2} style={[styles.optionDescription, density === 'compact' && styles.compactOptionDescription, { color: tokens.textSoft }]}>{option.description}</Text>}
              </Pressable>
              {!!actionLabel && !!onOptionAction && <Pressable accessibilityRole="button" accessibilityLabel={`${actionLabel} ${option.label}`} onPress={() => onOptionAction(option.value, option)} style={[styles.optionAction, density === 'compact' && styles.compactOptionAction, optionActionIcon ? styles.optionActionIcon : { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
                {optionActionIcon ?? <Text style={[styles.optionActionText, { color: palette.primary }]}>{actionLabel}</Text>}
              </Pressable>}
              {isSelected && <Text style={[styles.check, { color: palette.primary }]}>✓</Text>}
            </View>;
          })}
      </View>
    </View>
  );
}

/** Searchable native select presented in the shared, theme-aware bottom sheet. */
export function AppSearchableSelect({
  label,
  required,
  helperText,
  error,
  placeholder = 'Pilih salah satu',
  searchPlaceholder = 'Cari pilihan...',
  emptyMessage = 'Tidak ada pilihan yang cocok.',
  options,
  value,
  onValueChange,
  disabled = false,
  containerStyle,
  labelStyle,
  clearAction,
  trailingAction,
  leading,
}: AppSearchableSelectProps) {
  const { palette, tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  const close = () => setOpen(false);

  return (
    <>
      <FormFieldShell label={label} required={required} helperText={helperText} error={error} labelStyle={labelStyle}>
        <View style={[styles.trigger, { backgroundColor: tokens.surfaceSoft, borderColor: error ? palette.danger : tokens.borderSoft, opacity: disabled ? 0.58 : 1 }, containerStyle]}>
          {leading && <View pointerEvents="none" style={styles.leading}>{leading}</View>}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled, expanded: open }} disabled={disabled} onPress={() => setOpen(true)} style={styles.triggerValue}>
            <Text numberOfLines={1} style={[styles.value, { color: selected ? tokens.inputText : tokens.inputPlaceholder }]}>{selected?.label ?? placeholder}</Text>
          </Pressable>
          {clearAction && selected && <AppIconButton label={clearAction.label} size="small" variant="ghost" onPress={clearAction.onPress} style={styles.clearActionButton}>
            <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={16} tintColor={tokens.textSoft} />
          </AppIconButton>}
          <Pressable accessibilityRole="button" accessibilityLabel={label ? `Buka pilihan ${label.toLowerCase()}` : 'Buka pilihan'} accessibilityState={{ disabled, expanded: open }} disabled={disabled} onPress={() => setOpen(true)} hitSlop={4} style={styles.chevronFrame}>
            <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={18} tintColor={tokens.textSoft} />
          </Pressable>
          {trailingAction && <Pressable accessibilityRole="button" accessibilityLabel={trailingAction.label} disabled={disabled} onPress={trailingAction.onPress} hitSlop={5} style={({ pressed }) => [styles.trailingAction, { backgroundColor: tokens.primarySoft, opacity: pressed ? 0.72 : 1 }]}>{trailingAction.icon}</Pressable>}
        </View>
      </FormFieldShell>
      <AppBottomSheet visible={open} onClose={close} title={label ? `Pilih ${label.toLowerCase()}` : 'Pilih opsi'} subtitle={`${options.length} pilihan tersedia`} scrollable maxHeight="78%">
        <AppSearchableOptionList
          key={String(open)}
          options={options}
          value={value}
          onValueChange={(nextValue, option) => { onValueChange(nextValue, option); close(); }}
          searchPlaceholder={searchPlaceholder}
          emptyMessage={emptyMessage}
        />
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { width: '100%', minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 10 },
  triggerValue: { flex: 1, minWidth: 0, minHeight: 41, justifyContent: 'center' },
  leading: { alignItems: 'center', justifyContent: 'center', marginRight: 2 },
  value: { flex: 1, fontSize: 12, lineHeight: 18, includeFontPadding: false, textAlignVertical: 'center' },
  clearActionButton: { alignSelf: 'center', width: 28, minWidth: 28, height: 28, minHeight: 28, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 7 },
  chevronFrame: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  trailingAction: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  sheetContent: { gap: 12 },
  compactSheetContent: { gap: 5 },
  options: { gap: 3 },
  compactOptions: { gap: 1 },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 9, borderBottomWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  compactOption: { minHeight: 40, gap: 7, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  optionCopy: { flex: 1, minWidth: 0, justifyContent: 'center' },
  optionTitle: { fontSize: 13, fontWeight: '700' },
  compactOptionTitle: { fontSize: 12, lineHeight: 16 },
  optionDescription: { marginTop: 2, fontSize: 10, lineHeight: 15 },
  compactOptionDescription: { marginTop: 1, fontSize: 9, lineHeight: 12 },
  optionAction: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, paddingHorizontal: 8 },
  compactOptionAction: { minWidth: 34, minHeight: 34, borderRadius: 8, paddingHorizontal: 5 },
  optionActionIcon: { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 0 },
  optionActionText: { fontSize: 9, fontWeight: '800' },
  check: { fontSize: 17, fontWeight: '800' },
  empty: { paddingVertical: 25, textAlign: 'center', fontSize: 12 },
});
