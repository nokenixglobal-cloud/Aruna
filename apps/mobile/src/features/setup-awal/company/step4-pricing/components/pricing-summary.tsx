import { Building2, Layers3, PackagePlus, ReceiptText } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../../shared/utils/format-money';
import type { BillingPeriod, BusinessUnitDraft } from '../../../shared/types/setup.types';
import type { PricingAddon, PricingLine } from '../types/pricing.types';
import type { AddonModuleRecord } from '../types/addon-module.types';

type Props = {
  rows: PricingLine[];
  unitMap: Record<string, BusinessUnitDraft[]>;
  addons: PricingAddon[];
  addonRecords: AddonModuleRecord[];
  period: BillingPeriod;
  total: number;
  companyTypeName: string;
  companyTypeSubtotal: number;
};

function SummaryRow({ label, amount, muted = false }: { label: string; amount: string; muted?: boolean }) {
  const { tokens } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, paddingVertical: 8 }}>
      <Text style={{ flex: 1, color: muted ? tokens.textSoft : tokens.foreground, fontSize: 11, lineHeight: 16 }}>{label}</Text>
      <Text style={{ color: muted ? tokens.textSoft : tokens.foreground, fontSize: 11, fontWeight: '700', textAlign: 'right' }}>{amount}</Text>
    </View>
  );
}

export function PricingSummary({ rows, unitMap, addons, addonRecords, period, total, companyTypeName, companyTypeSubtotal }: Props) {
  const { palette, tokens } = useTheme();
  const unitLines = rows.map((row) => {
    const units = Array.isArray(unitMap[row.id]) ? unitMap[row.id] : [];
    const count = units.length || row.unitCount;
    const unitPrice = Number(row.pricePerUnit || (row.unitCount ? row.subtotal / row.unitCount : 0));
    return { row, units, count, unitPrice, subtotal: unitPrice * count };
  });
  const unitSubtotal = unitLines.reduce((sum, line) => sum + line.subtotal, 0);
  const addonLines = addons.map((addon) => {
    const cycle = period === 'yearly' ? 'YEARLY' : 'MONTHLY';
    const priceRow = addonRecords.find((row) => String(row.addon_module_id) === addon.module_id && String(row.billing_cycle || '').toUpperCase() === cycle);
    const price = Number(priceRow?.final_price ?? priceRow?.price ?? 0);
    return { ...addon, price: price > 0 ? price : addon.billing_period === period ? Number(addon.price || 0) : 0 };
  });
  const addonSubtotal = addonLines.reduce((sum, addon) => sum + addon.price, 0);
  const calculatedTotal = companyTypeSubtotal + unitSubtotal + addonSubtotal;
  const invoiceTotal = total > 0 ? total : calculatedTotal;
  const interval = period === 'yearly' ? 'tahun' : 'bulan';

  return (
    <View style={{ width: '100%', gap: 0, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 15, paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: tokens.borderSoft }}>
        <View style={{ width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.primarySoft }}>
          <ReceiptText size={17} color={palette.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: tokens.foreground, fontSize: 14, fontWeight: '800' }}>Ringkasan Langganan</Text>
          <Text style={{ color: tokens.textSoft, fontSize: 10, marginTop: 2 }}>Rincian biaya paket {period === 'yearly' ? 'tahunan' : 'bulanan'} Anda.</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: tokens.textSoft, fontSize: 9 }}>Periode</Text>
          <Text style={{ color: tokens.foreground, fontSize: 10, fontWeight: '800' }}>{period === 'yearly' ? 'Tahunan' : 'Bulanan'}</Text>
        </View>
      </View>

      {!!companyTypeName && <View style={{ marginHorizontal: 15, marginVertical: 6, paddingHorizontal: 13, paddingVertical: 11, borderWidth: 0.5, borderColor: tokens.borderSoft, borderRadius: 12, backgroundColor: tokens.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Building2 size={14} color={palette.primary} /><Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '800' }}>Company Type</Text></View>
        <Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15, marginTop: 4 }}>Biaya langganan untuk bentuk badan usaha perusahaan.</Text>
        <SummaryRow label={companyTypeName} amount={formatSetupMoney(companyTypeSubtotal)} />
      </View>}

      <View style={{ marginHorizontal: 15, marginVertical: 6, paddingHorizontal: 13, paddingVertical: 11, borderWidth: 0.5, borderColor: tokens.borderSoft, borderRadius: 12, backgroundColor: tokens.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Layers3 size={14} color={palette.primary} /><Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '800' }}>Company Units (Unit Usaha)</Text></View>
        <Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15, marginTop: 4, marginBottom: 5 }}>Harga bidang usaha dihitung untuk setiap unit yang dibuat pada bidang tersebut.</Text>
        {unitLines.length ? unitLines.map(({ row, units, count, unitPrice }) => <View key={row.id} style={{ paddingTop: 4 }}>
          <Text style={{ color: palette.primary, fontSize: 11, fontWeight: '700', paddingVertical: 5 }}>›  {row.name}</Text>
          <View style={{ marginLeft: 8, paddingLeft: 9, borderLeftWidth: 1, borderLeftColor: tokens.borderSoft }}>
            {Array.from({ length: count }, (_, index) => <SummaryRow key={`${row.id}-${index}`} muted label={`– ${units[index]?.nama_unit?.trim() || `Unit Usaha ${index + 1}`}`} amount={formatSetupMoney(unitPrice)} />)}
          </View>
        </View>) : <Text style={{ color: tokens.textSoft, fontSize: 10, paddingVertical: 8 }}>Belum ada unit usaha yang dipilih.</Text>}
      </View>

      <View style={{ marginHorizontal: 15, marginVertical: 6, paddingHorizontal: 13, paddingVertical: 11, borderWidth: 0.5, borderColor: tokens.borderSoft, borderRadius: 12, backgroundColor: tokens.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><PackagePlus size={14} color={palette.primary} /><Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '800' }}>Add-on Menu</Text></View>
        <Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15, marginTop: 4 }}>Fitur tambahan yang dipilih untuk melengkapi dashboard perusahaan.</Text>
        {addonLines.length ? addonLines.map((addon) => <SummaryRow key={addon.module_id} label={addon.module_name} amount={formatSetupMoney(addon.price)} />) : <Text style={{ color: tokens.textSoft, fontSize: 10, paddingVertical: 8 }}>Tidak ada add-on yang dipilih.</Text>}
      </View>

      <View style={{ marginHorizontal: 15, marginVertical: 6, paddingHorizontal: 13, paddingVertical: 11, borderWidth: 0.5, borderColor: tokens.borderSoft, borderRadius: 12, backgroundColor: tokens.surface }}>
        <SummaryRow label="Total" muted amount={formatSetupMoney(invoiceTotal)} />
        <SummaryRow label="PPN" muted amount="—" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderTopWidth: 0.5, borderTopColor: tokens.borderSoft, paddingTop: 11, marginTop: 3 }}>
          <View><Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>Grand Total</Text><Text style={{ color: tokens.textSoft, fontSize: 10, marginTop: 2 }}>Tagihan per {interval}</Text></View>
          <Text style={{ color: palette.primary, fontSize: 16, fontWeight: '900' }}>{formatSetupMoney(invoiceTotal)}</Text>
        </View>
      </View>
    </View>
  );
}
