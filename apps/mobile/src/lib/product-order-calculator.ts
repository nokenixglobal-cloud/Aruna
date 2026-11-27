//===============================================
//apps\mobile\src\lib\product-order-calculator.ts
//===============================================

export type ProductOrderValues = { width: number; height: number; depth: number; qty: number };
export type ProductOrderProfile = {
  kind: 'quantity' | 'length' | 'area' | 'volume';
  dimensionUnit: 'm' | 'cm' | 'mm';
  resultUnit: string;
  quantityUnit: string;
};

function normalizeUnit(value: unknown): string {
  return String(value ?? '').trim().toLowerCase().replace(/¹/g, '1').replace(/²/g, '2').replace(/³/g, '3').replace(/\s+/g, '').replace(/,/g, '.');
}

function resolveUnitType(value: unknown): string {
  const unit = normalizeUnit(value);
  if (['m', 'meter', 'meters', 'metre', 'metres', 'm1'].includes(unit)) return 'm';
  if (['cm', 'centimeter', 'centimeters', 'centimetre', 'centimetres', 'cm1'].includes(unit)) return 'cm';
  if (['mm', 'millimeter', 'millimeters', 'millimetre', 'millimetres', 'mm1'].includes(unit)) return 'mm';
  if (['m2', 'm^2', 'sqm', 'sq.m', 'meter2', 'meterpersegi', 'meterkuadrat', 'metre2', 'metrepersegi', 'metrekuadrat'].includes(unit)) return 'm2';
  if (['cm2', 'cm^2', 'sqcm', 'cmpersegi', 'cmkuadrat', 'centimeter2', 'centimeterpersegi', 'centimeterkuadrat'].includes(unit)) return 'cm2';
  if (['mm2', 'mm^2', 'sqmm', 'mmpersegi', 'mmkuadrat', 'millimeter2', 'millimeterpersegi', 'millimeterkuadrat'].includes(unit)) return 'mm2';
  if (['m3', 'm^3', 'cbm', 'cum', 'meter3', 'meterkubik', 'metrekubik'].includes(unit)) return 'm3';
  if (['cm3', 'cm^3', 'cc', 'centimeter3', 'centimeterkubik'].includes(unit)) return 'cm3';
  if (['mm3', 'mm^3', 'millimeter3', 'millimeterkubik'].includes(unit)) return 'mm3';
  if (['pcs', 'pc', 'piece', 'pieces', 'buah'].includes(unit)) return 'pcs';
  if (['unit', 'units'].includes(unit)) return 'unit';
  return 'unit';
}

export function getProductOrderProfile(product: Record<string, any>): ProductOrderProfile {
  const baseUnit = product.base_unit || product.units?.find?.((item: any) => item?.is_base) || product.units?.[0];
  const pricingUnit = product.pricing_unit_symbol || product.pricing_unit_name || product.unit_symbol || product.unit_name || product.unitName || product.unit || baseUnit?.symbol || baseUnit?.name;
  const declared = resolveUnitType(product.calculationType ?? product.calculation_type);
  const unitType = resolveUnitType(pricingUnit);
  const type = declared !== 'unit' ? declared : unitType;
  const dimensionUnit = type.startsWith('cm') ? 'cm' : type.startsWith('mm') ? 'mm' : 'm';
  const kind = type.endsWith('2') ? 'area' : type.endsWith('3') ? 'volume' : ['m', 'cm', 'mm'].includes(type) ? 'length' : 'quantity';
  const resultUnit = type === 'm2' ? 'm²' : type === 'cm2' ? 'cm²' : type === 'mm2' ? 'mm²' : type === 'm3' ? 'm³' : type === 'cm3' ? 'cm³' : type === 'mm3' ? 'mm³' : type;
  return {
    kind,
    dimensionUnit,
    resultUnit,
    quantityUnit: String(product.unit_name || product.unitName || product.unit || baseUnit?.name || baseUnit?.symbol || 'Unit').trim(),
  };
}

export function calculateProductOrder(profile: ProductOrderProfile, values: ProductOrderValues, unitPrice: number) {
  const width = Math.max(0, values.width || 0);
  const height = Math.max(0, values.height || 0);
  const depth = Math.max(0, values.depth || 0);
  const quantity = Math.max(0, values.qty || 0);
  const meters = profile.dimensionUnit === 'cm' ? 0.01 : profile.dimensionUnit === 'mm' ? 0.001 : 1;

  if (profile.kind === 'length') return { measured: width, subtotal: width * meters * unitPrice * (quantity || 1) };
  if (profile.kind === 'area') return { measured: width * height, subtotal: width * meters * height * meters * unitPrice * (quantity || 1) };
  if (profile.kind === 'volume') return { measured: width * height * depth, subtotal: width * meters * height * meters * depth * meters * unitPrice * (quantity || 1) };
  return { measured: quantity, subtotal: quantity * unitPrice };
}

export function formatOrderMeasurement(value: number): string {
  return value.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
