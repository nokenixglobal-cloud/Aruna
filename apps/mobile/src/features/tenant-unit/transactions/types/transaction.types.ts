//============================================================================
//apps\mobile\src\features\tenant-unit\transactions\types\transaction.types.ts
//============================================================================
export type TransactionsMode = 'TENANT' | 'UNIT';
export type TransactionStatus = 'draft' | 'waiting_payment' | 'paid' | 'completed' | 'cancelled';
export type TransactionPaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'QRIS' | 'E-WALLET' | 'DEBIT' | 'CREDIT' | 'GIRO' | 'CHEQUE';
export type TransactionItem = { id: string; name: string; quantity: number; unit_id?: string; unit_name?: string; price: number; subtotal?: number };
export type Transaction = {
  id: string; order_number: string; status: TransactionStatus; tenant_id?: string; unit_uuid?: string;
  customer_id?: string; customer_name?: string; customer_phone?: string; customer_email?: string; customer_address?: string;
  subtotal?: number; discount?: number; dpp?: number; tax?: number; service?: number; grand_total?: number;
  dp_amount?: number; payment_method?: TransactionPaymentMethod; payment_mode?: 'full' | 'dp';
  paid_amount?: number; remaining_amount?: number; change_amount?: number; payment_reference?: string;
  invoice_number?: string; created_at?: string; updated_at?: string; items: TransactionItem[];
};
export type TransactionFilter = { search: string; status: TransactionStatus | 'all'; paymentMethod: TransactionPaymentMethod | 'all'; startDate?: string; endDate?: string };
export type TransactionSummary = { totalTransactions: number; totalAmount: number; totalPaid: number; totalRemaining: number; totalCancelled: number };
