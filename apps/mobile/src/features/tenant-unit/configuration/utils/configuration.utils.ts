//===============================================================================
//apps\mobile\src\features\tenant-unit\configuration\utils\configuration.utils.ts
//===============================================================================
import type { ConfigurationKey, ConfigurationMode } from '../types/configuration.types';

/** Keep mobile access aligned with the scope gates on the web route pages. */
export function isConfigurationAvailable(mode: ConfigurationMode, key: ConfigurationKey) {
  if (mode === 'TENANT') return key !== 'payment' && key !== 'pos-pricing';
  return key !== 'cash-accounts' && key !== 'metode-pembayaran';
}
