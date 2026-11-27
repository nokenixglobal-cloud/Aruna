//===============================================================================
//apps\mobile\src\features\tenant-unit\configuration\types\configuration.types.ts
//===============================================================================
export type ConfigurationMode = 'TENANT' | 'UNIT';
export type ConfigurationKey = 'brands-product' | 'cash-accounts' | 'customer-types' | 'konfigurasi-produk' | 'metode-pembayaran' | 'payment' | 'pos-pricing' | 'product-units' | 'showcases' | 'warehouse';
export const CONFIGURATION_KEYS: ConfigurationKey[] = ['brands-product', 'cash-accounts', 'customer-types', 'konfigurasi-produk', 'metode-pembayaran', 'payment', 'pos-pricing', 'product-units', 'showcases', 'warehouse'];
export type ConfigurationScope = { mode: ConfigurationMode; contextUuid: string; companyId?: string | null };
