//================================================================================================
//apps\mobile\src\features\company\finance\settings\limit-approval\screens\LimitApprovalScreen.tsx
//================================================================================================
import { useAuth } from '@/contexts/auth-context';
import { FinanceSettingsResourceScreen } from '../../shared/screens/FinanceSettingsResourceScreen';
import { useLimitApproval } from '../hooks/useLimitApproval';
import { LIMIT_APPROVAL_FIELDS } from '../utils/limit-approval.config';
export function LimitApprovalScreen() { const { token, user } = useAuth(); const workspace = useLimitApproval(token, user?.company_id ?? user?.company_uuid); return <FinanceSettingsResourceScreen title="Limit Approval" description="Kelola batas nominal transaksi yang membutuhkan persetujuan." fields={LIMIT_APPROVAL_FIELDS} workspace={workspace} secureToggle />; }
