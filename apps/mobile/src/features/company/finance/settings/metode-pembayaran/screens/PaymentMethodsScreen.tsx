//====================================================================================================
//apps\mobile\src\features\company\finance\settings\metode-pembayaran\screens\PaymentMethodsScreen.tsx
//====================================================================================================
import { useAuth } from '@/contexts/auth-context';
import { FinanceSettingsResourceScreen } from '../../shared/screens/FinanceSettingsResourceScreen';
import { usePaymentMethods } from '../hooks/usePaymentMethods';
import { PAYMENT_METHOD_FIELDS } from '../utils/payment-method.config';
export function PaymentMethodsScreen() { const { token, user } = useAuth(); const workspace = usePaymentMethods(token, user?.company_id ?? user?.company_uuid); return <FinanceSettingsResourceScreen title="Metode Pembayaran" description="Kelola metode pembayaran yang tersedia untuk transaksi." fields={PAYMENT_METHOD_FIELDS} workspace={workspace} />; }
