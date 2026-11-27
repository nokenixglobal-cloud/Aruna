import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import { formatPriceInput } from '../utils/product.utils';
import type { ProductConversionDraft, ProductOption } from '../types/product.types';

const MAX_CONVERSION_UNITS = 2;
const fieldLabelStyle = { fontSize: 10, lineHeight: 14 } as const;
function sanitizeDecimal(value: string) {
  const normalized = value.replace(',', '.').replace(/[^\d.]/g, '');
  const separatorIndex = normalized.indexOf('.');
  if (separatorIndex < 0) return normalized;
  return (normalized.slice(0, separatorIndex) || '0') + '.' + normalized.slice(separatorIndex + 1).replace(/\./g, '');
}

type Props = {
  rows: ProductConversionDraft[];
  units: ProductOption[];
  baseUnitId: string;
  onAdd: () => void;
  onChange: (index: number, field: keyof ProductConversionDraft, value: string) => void;
  onRemove: (index: number) => void;
  onScanBarcode: (index: number) => void;
};

export function ProductConversionSection({ rows, units, baseUnitId, onAdd, onChange, onRemove, onScanBarcode }: Props) {
  const { palette, tokens } = useTheme();
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const baseUnitName = units.find((unit) => unit.id === baseUnitId)?.name ?? '';
  const canAdd = rows.length < MAX_CONVERSION_UNITS;

  const formatDecimal = (value: string) => {
    if (!value.trim()) return '';
    const number = Number(value.replace(',', '.'));
    return Number.isFinite(number) ? number.toFixed(2) : value;
  };

  return (
    <View style={styles.sectionWrap}>
      <View style={styles.sectionTitle}>
        <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}>
          <SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} size={16} tintColor={palette.primary} />
        </View>
        <View style={styles.sectionHeadingCopy}>
          <Text style={[styles.sectionHeading, { color: tokens.foreground }]}>Satuan Konversi</Text>
          <Text style={[styles.caption, { color: tokens.textSoft }]}>Tambahkan maksimal 2 satuan alternatif.</Text>
        </View>
      </View>

      {rows.map((row, index) => {
        const unitOptions = units
          .filter((unit) => unit.id !== baseUnitId && !rows.some((other, otherIndex) => otherIndex !== index && other.unit_id === unit.id))
          .map((unit) => ({ value: unit.id, label: unit.symbol ? `${unit.name} (${unit.symbol})` : unit.name }));
        const conversionFocusKey = `${index}-conversion`;
        const costFocusKey = `${index}-cost`;
        const priceFocusKey = `${index}-price`;

        return (
          <AppCard key={`${row.unit_id || 'unit'}-${index}`} padding={11} radius={7} style={styles.conversionCard}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleWrap}>
                <Text style={[styles.cardEyebrow, { color: palette.primary }]}>KONVERSI {index + 1}</Text>
                <Text style={[styles.cardTitle, { color: tokens.foreground }]}>Satuan Dasar {baseUnitName}</Text>
              </View>
              <AppIconButton label={`Hapus satuan konversi ${index + 1}`} size="small" variant="secondary" onPress={() => onRemove(index)} style={styles.removeButton}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={13} tintColor={palette.danger} />
              </AppIconButton>
            </View>

            <View style={styles.row}>
              <View style={styles.half}>
                <AppSearchableSelect labelStyle={fieldLabelStyle} label="Satuan konversi" options={unitOptions} value={row.unit_id} onValueChange={(value) => onChange(index, 'unit_id', value)} placeholder="Pilih satuan" />
              </View>
              <View style={styles.half}>
                <AppTextInput labelStyle={fieldLabelStyle} label="Jumlah Sat. Dasar" value={row.conversion} onChangeText={(value) => onChange(index, 'conversion', sanitizeDecimal(value))} onFocus={() => setFocusedField(conversionFocusKey)} onBlur={() => { onChange(index, 'conversion', formatDecimal(row.conversion)); setFocusedField(null); }} textAlign="right" keyboardType="decimal-pad" placeholder={focusedField === conversionFocusKey ? '' : '0.00'} density="compact" />
              </View>
            </View>

            <AppTextInput labelStyle={fieldLabelStyle} label="Barcode" value={row.barcode} onChangeText={(value) => onChange(index, 'barcode', value)} density="compact" trailing={<PressableBarcode onPress={() => onScanBarcode(index)} label={`Pindai barcode konversi ${index + 1}`} tintColor={palette.primary} />} />

            <View style={styles.row}>
              <View style={styles.half}>
                <AppTextInput labelStyle={fieldLabelStyle} label="Harga modal (Rp)" value={formatPriceInput(row.cost_price)} onChangeText={(value) => onChange(index, 'cost_price', value.replace(/[^\d]/g, ''))} onFocus={() => setFocusedField(costFocusKey)} onBlur={() => setFocusedField(null)} textAlign="right" keyboardType="numeric" placeholder={focusedField === costFocusKey ? '' : '0'} density="compact" />
              </View>
              <View style={styles.half}>
                <AppTextInput labelStyle={fieldLabelStyle} label="Harga jual (Rp)" value={formatPriceInput(row.price)} onChangeText={(value) => onChange(index, 'price', value.replace(/[^\d]/g, ''))} onFocus={() => setFocusedField(priceFocusKey)} onBlur={() => setFocusedField(null)} textAlign="right" keyboardType="numeric" placeholder={focusedField === priceFocusKey ? '' : '0'} density="compact" />
              </View>
            </View>
          </AppCard>
        );
      })}

      <View style={styles.addRow}>
        <AppButton title="+ Tambah" variant="outline" size="small" disabled={!canAdd || !baseUnitId} onPress={onAdd} style={styles.addButton} textStyle={styles.addButtonText} />
        {!canAdd && <Text style={[styles.limitHint, { color: tokens.textSoft }]}>Maksimal 2 satuan konversi</Text>}
      </View>
    </View>
  );
}

function PressableBarcode({ onPress, label, tintColor }: { onPress: () => void; label: string; tintColor: string }) {
  const { tokens } = useTheme();
  return (
    <AppIconButton label={label} size="small" variant="secondary" onPress={onPress} style={[styles.scanButton, { backgroundColor: tokens.surfaceSoft }]}>
      <SymbolView name={{ ios: 'barcode.viewfinder', android: 'document_scanner', web: 'document_scanner' }} size={16} tintColor={tintColor} />
    </AppIconButton>
  );
}

const styles = StyleSheet.create({
  sectionWrap: { gap: 8 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  sectionIcon: { width: 31, height: 31, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  sectionHeadingCopy: { flex: 1 },
  sectionHeading: { fontSize: 11, fontWeight: '900' },
  caption: { fontSize: 8, lineHeight: 12 },
  conversionCard: { gap: 9 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 1 },
  cardTitleWrap: { flex: 1 },
  cardEyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  cardTitle: { marginTop: 2, fontSize: 10, fontWeight: '800' },
  removeButton: { width: 30, minWidth: 30, height: 30, minHeight: 30, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 0, paddingVertical: 0, borderRadius: 15 },
  row: { flexDirection: 'row', gap: 7 },
  half: { flex: 1, minWidth: 0 },
  addRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 8 },
  addButton: { minWidth: 78, minHeight: 28, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7 },
  addButtonText: { fontSize: 10, lineHeight: 13, fontWeight: '700' },
  limitHint: { fontSize: 8 },
  scanButton: { width: 30, minWidth: 30, height: 30, minHeight: 30, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 0, paddingVertical: 0, borderRadius: 9 },
});
