//===============================
//apps\mobile\src\app\_layout.tsx
//===============================
import '@/global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/contexts/auth-context';
import { ThemeProvider, useTheme } from '@/theme';
import { CompanyDashboardAccessGate } from '@/components/dashboard/CompanyDashboardAccessGate';

function AppNavigator() {
  const { mode, tokens } = useTheme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <CompanyDashboardAccessGate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.background } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="products" />
        <Stack.Screen name="products/[slug]" />
        <Stack.Screen name="tenan-unit/[ownerType]/[ownerId]" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(buyer)/cart" />
        <Stack.Screen name="(buyer)/chat" />
        <Stack.Screen name="(buyer)/checkout" />
        <Stack.Screen name="(buyer)/notifications" />
        <Stack.Screen name="profile/preferences" />
        <Stack.Screen name="dashboard/index" />
        <Stack.Screen name="dashboard/[contextUuid]/index" />
        <Stack.Screen name="dashboard/[contextUuid]/penjualan" />
        <Stack.Screen name="dashboard/[contextUuid]/customer" />
        <Stack.Screen name="dashboard/[contextUuid]/pesanan/index" />
        <Stack.Screen name="dashboard/[contextUuid]/pesanan/create" />
        <Stack.Screen name="dashboard/[contextUuid]/pesanan-marketplace" />
        <Stack.Screen name="dashboard/[contextUuid]/transactions" />
        <Stack.Screen name="dashboard/[contextUuid]/menu-overview" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/index" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/brands-product" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/cash-accounts" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/customer-types" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/konfigurasi-produk" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/metode-pembayaran" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/payment" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/pos-pricing" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/product-units" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/showcases" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/warehouse" />
        <Stack.Screen name="dashboard/[contextUuid]/unit-konfigurasi/[feature]" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/index" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/rfq" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/penawaran" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/penawaran-masuk" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/negosiasi" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/kontrak" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/pelaksanaan" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/pantauan-progres" />
        <Stack.Screen name="dashboard/[contextUuid]/rfq-center/selesai" />
        <Stack.Screen name="dashboard/[contextUuid]/products/index" />
        <Stack.Screen name="dashboard/[contextUuid]/products/create" />
        <Stack.Screen name="dashboard/[contextUuid]/products/[productId]/edit" />
        <Stack.Screen name="dashboard/[contextUuid]/products/[productId]/preview" />
        <Stack.Screen name="dashboard/[contextUuid]/products/[productId]/variants/index" />
        <Stack.Screen name="dashboard/[contextUuid]/assembled-products/index" />
        <Stack.Screen name="dashboard/[contextUuid]/assembled-products/create" />
        <Stack.Screen name="dashboard/[contextUuid]/assembled-products/[assembledProductId]/detail" />
        <Stack.Screen name="dashboard/[contextUuid]/assembled-products/[assembledProductId]/edit" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/index" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-history" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-in/index" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-in/create" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-out/index" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-out/create" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-opname/index" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-opname/create" />
        <Stack.Screen name="dashboard/[contextUuid]/inventory/stock-import" />
        <Stack.Screen name="dashboard/company/approvals-center/index" />
        <Stack.Screen name="dashboard/company/approvals-center/approval-config" />
        <Stack.Screen name="dashboard/company/approvals-center/approval-rules" />
        <Stack.Screen name="dashboard/company/approvals-center/workflow" />
        <Stack.Screen name="dashboard/company/approvals-center/workflow/[id]" />
        <Stack.Screen name="dashboard/company/rfq-center/index" />
        <Stack.Screen name="dashboard/company/rfq-center/rfq" />
        <Stack.Screen name="dashboard/company/rfq-center/penawaran" />
        <Stack.Screen name="dashboard/company/rfq-center/penawaran-masuk" />
        <Stack.Screen name="dashboard/company/rfq-center/negosiasi" />
        <Stack.Screen name="dashboard/company/rfq-center/kontrak" />
        <Stack.Screen name="dashboard/company/rfq-center/pelaksanaan" />
        <Stack.Screen name="dashboard/company/rfq-center/pantauan-progres" />
        <Stack.Screen name="dashboard/company/rfq-center/selesai" />
        <Stack.Screen name="dashboard/employee" />
        <Stack.Screen name="dashboard/company/business-partners/index" />
        <Stack.Screen name="dashboard/company/business-partners/base-customers" />
        <Stack.Screen name="dashboard/company/business-partners/customer-types" />
        <Stack.Screen name="dashboard/company/business-partners/suppliers" />
        <Stack.Screen name="dashboard/company/business-partners/purchase-order" />
        <Stack.Screen name="dashboard/company/business-partners/vendor-contract" />
        <Stack.Screen name="dashboard/company/company-profile/index" />
        <Stack.Screen name="dashboard/company/company-profile/aset-fasilitas" />
        <Stack.Screen name="dashboard/company/company-profile/dokumen" />
        <Stack.Screen name="dashboard/company/company-profile/identitas" />
        <Stack.Screen name="dashboard/company/company-profile/kepemilikan" />
        <Stack.Screen name="dashboard/company/company-profile/legalitas" />
        <Stack.Screen name="dashboard/company/company-profile/struktur" />
        <Stack.Screen name="dashboard/company/company-profile/unit-usaha" />
        <Stack.Screen name="dashboard/company/keuangan/index" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/tambah" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/draft" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/revisi" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/riwayat" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/[id]" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/riwayat/[id]" />
        <Stack.Screen name="dashboard/company/keuangan/anggaran/budget-item/[id]" />
        <Stack.Screen name="dashboard/company/keuangan/aset-penyusutan" />
        <Stack.Screen name="dashboard/company/keuangan/hutang" />
        <Stack.Screen name="dashboard/company/keuangan/kas-bank" />
        <Stack.Screen name="dashboard/company/keuangan/kas-bank/[id]" />
        <Stack.Screen name="dashboard/company/keuangan/kas-bank/transfer" />
        <Stack.Screen name="dashboard/company/keuangan/laporan" />
        <Stack.Screen name="dashboard/company/keuangan/modal-investasi" />
        <Stack.Screen name="dashboard/company/keuangan/modal-investasi/tambah" />
        <Stack.Screen name="dashboard/company/keuangan/pajak-kewajiban" />
        <Stack.Screen name="dashboard/company/keuangan/pemasukan" />
        <Stack.Screen name="dashboard/company/keuangan/pendapatan" />
        <Stack.Screen name="dashboard/company/keuangan/pemasukan/list" />
        <Stack.Screen name="dashboard/company/keuangan/pemasukan/tambah" />
        <Stack.Screen name="dashboard/company/keuangan/pengaturan" />
        <Stack.Screen name="dashboard/company/keuangan/pengeluaran" />
        <Stack.Screen name="dashboard/company/keuangan/pengeluaran/list" />
        <Stack.Screen name="dashboard/company/keuangan/pengeluaran/tambah" />
        <Stack.Screen name="dashboard/company/keuangan/pengeluaran/recurring" />
        <Stack.Screen name="dashboard/company/keuangan/permintaan-dana" />
        <Stack.Screen name="dashboard/company/keuangan/permintaan-dana/list" />
        <Stack.Screen name="dashboard/company/keuangan/permintaan-dana/tambah" />
        <Stack.Screen name="dashboard/company/keuangan/permintaan-dana/[id]" />
        <Stack.Screen name="dashboard/company/keuangan/piutang" />
        <Stack.Screen name="dashboard/company/assets/index" />
        <Stack.Screen name="dashboard/company/assets/disposal" />
        <Stack.Screen name="dashboard/company/assets/kondisi-lokasi" />
        <Stack.Screen name="dashboard/company/assets/laporan" />
        <Stack.Screen name="dashboard/company/assets/mutasi-asset" />
        <Stack.Screen name="dashboard/company/assets/pengaturan" />
        <Stack.Screen name="dashboard/company/assets/perawatan" />
        <Stack.Screen name="dashboard/company/assets/pic-asset" />
        <Stack.Screen name="dashboard/company/assets/registration" />
        <Stack.Screen name="dashboard/company/hr-payroll/index" />
        <Stack.Screen name="dashboard/company/hr-payroll/absensi-cuti" />
        <Stack.Screen name="dashboard/company/hr-payroll/bpjs-asuransi" />
        <Stack.Screen name="dashboard/company/hr-payroll/jabatan-struktur" />
        <Stack.Screen name="dashboard/company/hr-payroll/kontrak-dokumen" />
        <Stack.Screen name="dashboard/company/hr-payroll/laporan-hr" />
        <Stack.Screen name="dashboard/company/hr-payroll/manpower" />
        <Stack.Screen name="dashboard/company/hr-payroll/mutasi-karyawan" />
        <Stack.Screen name="dashboard/company/hr-payroll/payroll-gaji" />
        <Stack.Screen name="dashboard/company/pengaturan/index" />
        <Stack.Screen name="dashboard/company/pengaturan/audit-log" />
        <Stack.Screen name="dashboard/company/pengaturan/format-dokumen" />
        <Stack.Screen name="dashboard/company/pengaturan/keamanan" />
        <Stack.Screen name="dashboard/company/pengaturan/notifikasi" />
        <Stack.Screen name="dashboard/company/pengaturan/system" />
        <Stack.Screen name="dashboard/company/pengaturan/team-access" />
        <Stack.Screen name="dashboard/company/reports/index" />
        <Stack.Screen name="dashboard/company/reports/sdm" />
        <Stack.Screen name="dashboard/company/reports/aset-fasilitas" />
        <Stack.Screen name="dashboard/company/reports/audit" />
        <Stack.Screen name="dashboard/company/reports/keuangan" />
        <Stack.Screen name="dashboard/company/reports/operasional" />
        <Stack.Screen name="dashboard/company/reports/pajak" />
      </Stack>
      </CompanyDashboardAccessGate>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
