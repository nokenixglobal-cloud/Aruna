BEGIN;

-- Limit Approval is a single threshold per company jabatan and is used only
-- for amount-based routing of direct Pengeluaran approvals.
-- If an earlier version added menu_id, retain the expense-specific value
-- where available, collapse any module-specific duplicates, then remove it.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'finance'
      AND table_name = 'limit_approvals'
      AND column_name = 'menu_id'
  ) THEN
    WITH ranked AS (
      SELECT la.id,
             ROW_NUMBER() OVER (
               PARTITION BY la.company_id, la.role_id
               ORDER BY
                 CASE WHEN LOWER(COALESCE(menu.route, '')) LIKE '%/keuangan/pengeluaran%' THEN 0 ELSE 1 END,
                 la.updated_at DESC NULLS LAST,
                 la.created_at DESC NULLS LAST,
                 la.id
             ) AS row_number
      FROM finance.limit_approvals la
      LEFT JOIN core.menus menu ON menu.id = la.menu_id
    )
    DELETE FROM finance.limit_approvals la
    USING ranked
    WHERE la.id = ranked.id
      AND ranked.row_number > 1;

    DROP INDEX IF EXISTS finance.uq_finance_limit_approvals_company_role_menu;
    ALTER TABLE finance.limit_approvals DROP COLUMN menu_id;
  END IF;
END $$;

-- The former module-aware key may have replaced the original company-role key.
CREATE UNIQUE INDEX IF NOT EXISTS uq_finance_limit_approvals_company_role
  ON finance.limit_approvals (company_id, role_id);

-- Keep pending direct expenses out of cash and budget postings until approved.
ALTER TABLE finance.expense_records
  ADD COLUMN IF NOT EXISTS budget_item_id uuid,
  ADD COLUMN IF NOT EXISTS approval_status varchar(20) NOT NULL DEFAULT 'approved';

CREATE INDEX IF NOT EXISTS idx_expense_records_company_budget_approval
  ON finance.expense_records (company_id, budget_item_id, approval_status);

COMMIT;
