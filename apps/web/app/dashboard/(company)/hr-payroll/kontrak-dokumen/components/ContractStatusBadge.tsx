//=======================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\kontrak-dokumen\components\ContractStatusBadge.tsx
//=======================================================================================
import type { ContractDisplayStatus } from '../types/contract';
import { CONTRACT_STATUS_LABELS } from '../utils/contract';

const STATUS_STYLES: Record<ContractDisplayStatus, string> = {
  draft: 'border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]',
  scheduled: 'border-[var(--info)]/20 bg-[var(--info)]/10 text-[var(--info)]',
  active: 'border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]',
  expired: 'border-[var(--warning)]/20 bg-[var(--warning)]/10 text-[var(--warning)]',
  terminated: 'border-[var(--danger)]/20 bg-[var(--danger)]/10 text-[var(--danger)]',
};

export function ContractStatusBadge({ status }: { status: ContractDisplayStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLES[status]}`}>{CONTRACT_STATUS_LABELS[status]}</span>;
}
