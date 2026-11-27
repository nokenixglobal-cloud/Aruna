//====================================================================
//apps\mobile\src\components\marketplace\products\ProductOrderCard.tsx
//====================================================================

import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { calculateProductOrder, formatOrderMeasurement, getProductOrderProfile } from '@/lib/product-order-calculator';
import { useTheme } from '@/theme';

type ProductOrderCardProps = {
  product: Record<string, any>;
  variants: Record<string, any>[];
  selectedVariant: Record<string, any> | null;
  quantity: number;
  price: number;
  stock: number | null;
  unit: string;
  onVariantChange: (variant: Record<string, any>) => void;
  onQuantityChange: (quantity: number) => void;
  onAction: (action: 'Beli Sekarang' | 'Keranjang' | 'Chat', details: { quantity: number; variantId?: string; assembledSpec?: { width: number; height: number; depth: number; unit: string } }) => void;
  onLayout?: (y: number) => void;
};

const formatMoney = (value: number) => value.toLocaleString('id-ID');

export function ProductOrderCard({ product, variants, selectedVariant, quantity, price, stock, unit, onVariantChange, onQuantityChange, onAction, onLayout }: ProductOrderCardProps) {
  const { palette, tokens } = useTheme();
  const colors = { card: tokens.card, border: tokens.border, text: tokens.foreground, muted: tokens.textSoft, accent: palette.primary, primaryForeground: palette.primaryForeground, soft: tokens.primarySoft };
  const [dimensions, setDimensions] = useState({ width: '', height: '', depth: '' });
  const [quantityValue, setQuantityValue] = useState(String(quantity));
  const calculationProduct = useMemo(() => {
    const baseUnit = product.base_unit || product.units?.find?.((item: any) => item?.is_base) || product.units?.[0];
    return {
      ...product,
      ...selectedVariant,
      price,
      calculation_type: product.calculation_type ?? product.calculationType ?? selectedVariant?.calculation_type,
      pricing_unit_symbol: product.pricing_unit_symbol || product.unit_symbol || baseUnit?.symbol || selectedVariant?.pricing_unit_symbol || selectedVariant?.unit_symbol,
      pricing_unit_name: product.pricing_unit_name || baseUnit?.name || selectedVariant?.pricing_unit_name,
      unit_name: product.unit_name || product.unitName || product.unit || baseUnit?.name || selectedVariant?.unit_name,
    };
  }, [product, price, selectedVariant]);
  const profile = useMemo(() => getProductOrderProfile(calculationProduct), [calculationProduct]);
  const isDimensional = profile.kind !== 'quantity';
  const calculated = calculateProductOrder(profile, {
    width: Number(dimensions.width.replace(',', '.')) || 0,
    height: Number(dimensions.height.replace(',', '.')) || 0,
    depth: Number(dimensions.depth.replace(',', '.')) || 0,
    qty: quantity,
  }, price);
  const subtotal = calculated.subtotal;

  useEffect(() => {
    setDimensions({ width: '', height: '', depth: '' });
    setQuantityValue('1');
  }, [product.id, selectedVariant?.id]);

  const changeDimension = (key: 'width' | 'height' | 'depth', value: string) => {
    const normalized = value.replace(',', '.').replace(/[^\d.]/g, '');
    const decimalIndex = normalized.indexOf('.');
    setDimensions((current) => ({ ...current, [key]: decimalIndex < 0 ? normalized : `${normalized.slice(0, decimalIndex + 1)}${normalized.slice(decimalIndex + 1).replace(/\./g, '')}` }));
  };

  const dimensionFields: { key: 'width' | 'height' | 'depth'; label: string }[] = profile.kind === 'volume'
    ? [{ key: 'width', label: 'Panjang' }, { key: 'height', label: 'Lebar' }, { key: 'depth', label: 'Tinggi' }]
    : profile.kind === 'area'
      ? [{ key: 'width', label: 'Panjang' }, { key: 'height', label: 'Lebar' }]
      : profile.kind === 'length' ? [{ key: 'width', label: 'Panjang' }] : [];

  const actionIcons = {
    'Beli Sekarang': { ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' },
    Keranjang: { ios: 'cart.fill', android: 'shopping_cart', web: 'shopping_cart' },
    Chat: { ios: 'bubble.left.and.bubble.right.fill', android: 'chat', web: 'chat' },
  } as const;

  const renderAction = (action: 'Beli Sekarang' | 'Keranjang' | 'Chat', variant: 'primary' | 'outline' | 'secondary') => (
    <AppIconButton
      key={action}
      label={action}
      hint={`Lanjutkan dengan ${action.toLowerCase()}`}
      onPress={() => onAction(action, {
        quantity: Math.max(1, Math.round(quantity)),
        variantId: selectedVariant?.id ? String(selectedVariant.id) : undefined,
        assembledSpec: product.product_source === 'ASSEMBLED' || product.source === 'assembled'
          ? {
              width: Number(dimensions.width.replace(',', '.')) || 0,
              height: Number(dimensions.height.replace(',', '.')) || 0,
              depth: Number(dimensions.depth.replace(',', '.')) || 0,
              unit: profile.dimensionUnit,
            }
          : undefined,
      })}
      variant={variant}
      style={[styles.iconAction, action === 'Beli Sekarang' ? styles.primaryAction : styles.otherAction]}
    >
      <SymbolView name={actionIcons[action]} size={20} weight="semibold" tintColor={action === 'Beli Sekarang' ? colors.primaryForeground : colors.accent} fallback={<Text style={[styles.iconFallback, { color: action === 'Beli Sekarang' ? colors.primaryForeground : colors.accent }]}>{action === 'Beli Sekarang' ? '▣' : action === 'Keranjang' ? '▱' : '◌'}</Text>} />
    </AppIconButton>
  );

  return (
    <AppCard onLayout={onLayout ? (event) => onLayout(event.nativeEvent.layout.y) : undefined} padding={14} radius={12}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Atur Pesanan</Text>
      <Text style={[styles.sectionHint, { color: colors.muted }]}>{isDimensional ? `Isi ukuran sesuai satuan ${profile.dimensionUnit}; total dihitung otomatis.` : 'Pilih varian dan jumlah yang diinginkan.'}</Text>

      {variants.length > 0 && <View style={styles.variantSection}>
        <Text style={[styles.variantTitle, { color: colors.text }]}>Pilih varian</Text>
        <View style={styles.variantList}>{variants.map((variant) => {
          const selected = selectedVariant?.id === variant.id;
          const variantPrice = Number(variant.price ?? 0);
          return <Pressable key={String(variant.id)} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => onVariantChange(variant)} style={[styles.variantChip, { borderColor: selected ? colors.accent : colors.border, backgroundColor: selected ? colors.soft : colors.card }]}>
            <Text numberOfLines={1} style={[styles.variantName, { color: selected ? colors.accent : colors.text }]}>{String(variant.attributes?.dimensi || variant.name || 'Varian')}</Text>
            <Text style={[styles.variantPrice, { color: colors.accent }]}>Rp {formatMoney(variantPrice)}</Text>
          </Pressable>;
        })}</View>
      </View>}

      {isDimensional && <>
        <View style={styles.dimensionFields}>
          {dimensionFields.map((field) => <View key={field.key} style={styles.dimensionField}>
            <AppTextInput
              label={`${field.label} (${profile.dimensionUnit})`}
              value={dimensions[field.key]}
              placeholder="0.00"
              keyboardType="decimal-pad"
              inputMode="decimal"
              onChangeText={(value) => changeDimension(field.key, value)}
              density="compact"
              style={styles.dimensionInput}
            />
          </View>)}
        </View>
        <View style={[styles.measurementResult, { backgroundColor: colors.soft }]}>
          <Text style={[styles.quantityTitle, { color: colors.muted }]}>{profile.kind === 'area' ? 'Luas' : profile.kind === 'volume' ? 'Volume' : 'Jumlah'}</Text>
          <Text style={[styles.measurementValue, { color: colors.text }]}>{formatOrderMeasurement(calculated.measured)} <Text style={[styles.quantityHint, { color: colors.muted }]}>{profile.resultUnit}</Text></Text>
        </View>
      </>}
      <View style={styles.quantityFields}>
        <AppTextInput
          label="Quantity"
          value={quantityValue}
          placeholder="0.00"
          keyboardType="decimal-pad"
          inputMode="decimal"
          onChangeText={(value) => {
            setQuantityValue(value);
            onQuantityChange(Math.max(0, Number(value.replace(',', '.')) || 0));
          }}
          density="compact"
          containerStyle={styles.quantityInput}
        />
        <View style={[styles.unitField, { backgroundColor: colors.soft }]}>
          <Text style={[styles.quantityHint, { color: colors.muted }]}>Satuan</Text>
          <Text style={[styles.unitValue, { color: colors.text }]}>{profile.quantityUnit}</Text>
        </View>
      </View>
      {stock !== null && <Text style={[styles.quantityHint, styles.quantityStock, { color: colors.muted }]}>Stok tersedia: {stock.toLocaleString('id-ID')} {unit}</Text>}

      <View style={styles.subtotalRow}>
        <View><Text style={[styles.subtotalLabel, { color: colors.muted }]}>{isDimensional ? 'Estimasi total berdasarkan ukuran' : `Subtotal · ${quantity} ${profile.quantityUnit}`}</Text><Text style={[styles.shippingHint, { color: colors.muted }]}>Belum termasuk ongkos kirim</Text></View>
        <Text style={[styles.subtotal, { color: colors.accent }]}>Rp. {formatMoney(subtotal)}</Text>
      </View>
      <View style={styles.actions}>
        {renderAction('Beli Sekarang', 'primary')}
        {renderAction('Keranjang', 'outline')}
        {renderAction('Chat', 'secondary')}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  sectionHint: { fontSize: 11, marginTop: 3 },
  variantSection: { marginTop: 13, gap: 8 },
  variantTitle: { fontSize: 12, fontWeight: '700' },
  variantList: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  variantChip: { maxWidth: '100%', minHeight: 36, borderWidth: 1, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7 },
  variantName: { flexShrink: 1, fontSize: 10, fontWeight: '700' },
  variantPrice: { fontSize: 9, fontWeight: '800' },
  dimensionFields: { flexDirection: 'row', gap: 7, marginTop: 13 },
  dimensionField: { flex: 1, minWidth: 0 },
  dimensionInput: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  measurementResult: { borderRadius: 9, paddingHorizontal: 11, paddingVertical: 9, marginTop: 8 },
  measurementValue: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  quantityFields: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, marginTop: 12 },
  quantityInput: { flex: 1 },
  unitField: { width: 110, minHeight: 44, justifyContent: 'center', borderRadius: 11, paddingHorizontal: 11, marginBottom: 4 },
  unitValue: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  quantityStock: { marginTop: 6 },
  quantityTitle: { fontSize: 12, fontWeight: '700' },
  quantityHint: { fontSize: 9, marginTop: 3 },
  subtotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 12, paddingHorizontal: 2 },
  subtotalLabel: { fontSize: 10, fontWeight: '700' },
  shippingHint: { fontSize: 9, marginTop: 3 },
  subtotal: { flexShrink: 0, fontSize: 13, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 9, marginTop: 12 },
  iconAction: { flex: 1, width: undefined, minWidth: 0, minHeight: 44, height: 44, borderRadius: 10, paddingHorizontal: 0, paddingVertical: 0 },
  primaryAction: { flex: 1 },
  otherAction: { flex: 1 },
  iconFallback: { fontSize: 20, fontWeight: '700' },
});
