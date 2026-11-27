//==============================================================================================
//apps\mobile\src\features\company\finance\settings\cash-accounts\screens\CashAccountsScreen.tsx
//==============================================================================================
import { FinanceSettingsResourceScreen } from '../../shared/screens/FinanceSettingsResourceScreen';
import { useAuth } from '@/contexts/auth-context';
import { useCashAccounts } from '../hooks/useCashAccounts';
import { CASH_ACCOUNT_FIELDS } from '../utils/cash-account.config';
export function CashAccountsScreen() { const { token, user } = useAuth(); const workspace = useCashAccounts(token, user?.company_id ?? user?.company_uuid); return <FinanceSettingsResourceScreen title="Akun Kas / Rekening" description="Kelola akun kas dan rekening transaksi perusahaan." fields={CASH_ACCOUNT_FIELDS} workspace={workspace} />; }
