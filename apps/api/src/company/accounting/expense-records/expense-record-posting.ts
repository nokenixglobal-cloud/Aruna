import { EntityManager } from "typeorm";

export interface ExpensePostingInput {
  company_id: string;
  user_id: string;
  expense_id: string;
  budget_item_id: string;
  expense_category_id: string;
  expense_type_id?: string | null;
  cash_account_id: string;
  amount: number | string;
  description?: string | null;
  date: string;
}

/** Apply the accounting side effects only after the expense is authorized. */
export async function postExpenseRecord(
  manager: EntityManager,
  expense: ExpensePostingInput,
): Promise<void> {
  const categoryRows = await manager.query(
    `SELECT name FROM finance.expense_categories
     WHERE id = $1::uuid AND company_id = $2::uuid LIMIT 1`,
    [expense.expense_category_id, expense.company_id],
  );

  if (String(categoryRows[0]?.name ?? "").toLowerCase().includes("aset")) {
    await manager.query(
      `INSERT INTO assets.company_assets
        (company_id, nama_aset, kategori_id, status_id, nilai_perolehan,
         tanggal_perolehan, jumlah, created_by)
       VALUES (
         $1::uuid, $2,
         (SELECT ac.id FROM assets.asset_categories ac
          JOIN finance.expense_types et ON LOWER(et.name) = LOWER(ac.name)
          WHERE et.id = $3::uuid LIMIT 1),
         (SELECT id FROM assets.asset_status WHERE name ILIKE '%milik%' LIMIT 1),
         $4::numeric, $5, 1, $6::uuid
       )`,
      [
        expense.company_id,
        expense.description,
        expense.expense_type_id ?? null,
        expense.amount,
        expense.date,
        expense.user_id,
      ],
    );
  }

  await manager.query(
    `INSERT INTO finance.cash_ledger
      (company_id, account_id, posting_date, source_type, source_reference,
       description, amount_in, amount_out, dc_flag)
     VALUES ($1::uuid, $2::uuid, $3, 'EXPENSE', $4::uuid, $5, 0, $6::numeric, 'C')`,
    [
      expense.company_id,
      expense.cash_account_id,
      expense.date,
      expense.expense_id,
      expense.description ?? "Expense",
      expense.amount,
    ],
  );

  await manager.query(
    `INSERT INTO finance.budget_realizations
      (budget_item_id, expense_record_id, amount)
     VALUES ($1::uuid, $2::uuid, $3::numeric)`,
    [expense.budget_item_id, expense.expense_id, expense.amount],
  );

  await manager.query(
    `UPDATE finance.expense_records
     SET approval_status = 'approved', updated_at = NOW()
     WHERE id = $1::uuid AND company_id = $2::uuid`,
    [expense.expense_id, expense.company_id],
  );
}
