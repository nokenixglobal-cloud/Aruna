//======================================================================================
//apps\mobile\src\features\company\finance\settings\tax-types\screens\TaxTypesScreen.tsx
//======================================================================================
import { useAuth } from '@/contexts/auth-context';
import { FinanceSettingsResourceScreen } from '../../shared/screens/FinanceSettingsResourceScreen';
import { useTaxTypes } from '../hooks/useTaxTypes';
import { TAX_TYPE_FIELDS } from '../utils/tax-type.config';
export function TaxTypesScreen() { const { token, user } = useAuth(); const workspace = useTaxTypes(token, user?.company_id ?? user?.company_uuid); return <FinanceSettingsResourceScreen title="Jenis Pajak" description="Kelola kode dan tarif pajak perusahaan." fields={TAX_TYPE_FIELDS} workspace={workspace} secureToggle />; }
