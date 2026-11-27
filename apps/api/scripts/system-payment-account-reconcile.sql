-- Reconcile historical System invoice receipts whose cash-ledger account
-- differs from the account explicitly saved on the paid invoice.
-- Safe to rerun: rows are changed only while the account IDs still differ.
BEGIN;

CREATE TEMP TABLE _system_invoice_account_corrections ON COMMIT DROP AS
SELECT
  l.id AS ledger_id,
  l.company_id,
  l.account_id AS old_account_id,
  i.payment_account_id AS new_account_id,
  COALESCE(l.amount_in, 0)::numeric - COALESCE(l.amount_out, 0)::numeric AS balance_delta,
  i.payment_method
FROM system.system_invoices i
JOIN finance.transactions ft
  ON ft.source_type = 'SYSTEM_INVOICE'
 AND ft.source_id = i.id
JOIN finance.cash_ledger l
  ON l.transaction_id = ft.id
 AND l.company_id = i.company_id
 AND UPPER(COALESCE(l.source_type, '')) = 'SYSTEM_PAYMENT'
JOIN finance.cash_accounts target_account
  ON target_account.id = i.payment_account_id
 AND target_account.company_id = i.company_id
WHERE i.status = 'paid'
  AND i.payment_account_id IS NOT NULL
  AND l.account_id IS DISTINCT FROM i.payment_account_id;

-- Move each receipt's balance contribution off the old account.
UPDATE finance.cash_balance balance
SET balance = balance.balance - correction.amount,
    updated_at = NOW()
FROM (
  SELECT company_id, old_account_id, SUM(balance_delta) AS amount
  FROM _system_invoice_account_corrections
  WHERE balance_delta <> 0
  GROUP BY company_id, old_account_id
) correction
WHERE balance.company_id = correction.company_id
  AND balance.account_id = correction.old_account_id;

-- Add the same contribution to the invoice's selected account.
INSERT INTO finance.cash_balance (account_id, balance, company_id, tenant_id, updated_at)
SELECT new_account_id, SUM(balance_delta), company_id, NULL, NOW()
FROM _system_invoice_account_corrections
WHERE balance_delta <> 0
GROUP BY company_id, new_account_id
ON CONFLICT (company_id, account_id) WHERE company_id IS NOT NULL
DO UPDATE SET balance = finance.cash_balance.balance + EXCLUDED.balance,
              updated_at = NOW();

UPDATE finance.cash_ledger ledger
SET account_id = correction.new_account_id,
    updated_at = NOW()
FROM _system_invoice_account_corrections correction
WHERE ledger.id = correction.ledger_id;

UPDATE finance.transactions transaction_row
SET payment_method = correction.payment_method,
    updated_at = NOW()
FROM _system_invoice_account_corrections correction
JOIN finance.cash_ledger ledger ON ledger.id = correction.ledger_id
WHERE transaction_row.id = ledger.transaction_id
  AND correction.payment_method IS NOT NULL;

SELECT COUNT(*)::integer AS corrected_receipt_count
FROM _system_invoice_account_corrections;

COMMIT;
