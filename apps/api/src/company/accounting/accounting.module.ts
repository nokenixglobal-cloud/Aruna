// ====================================================
// apps\api\src\company\accounting\accounting.module.ts
// ====================================================

import { Module } from "@nestjs/common";
import { AuthModule } from "../../system/auth/auth.module";
import { CompanyGuard } from "../../system/guards/company.guard";

/* ===================== SUB MODULES ===================== */
import { AccountingSettingModule } from "./accounting-setting/accounting-setting.module";
import { CashAccountsModule } from "./cash-accounts/cash-accounts.module";
import { CashLedgerModule } from "./cash-ledger/cash-ledger.module";
import { BudgetsModule } from "./budgets/budgets.module";
import { EquityTransactionsModule } from "./equity-transactions/equity-transactions.module";
import { ExpenseRecordsModule } from "./expense-records/expense-records.module";
import { IncomeRecordsModule } from "./income-records/income-records.module";
import { CashTransfersModule } from "./cash-transfers/cash-transfers.module";
import { LiabilitiesModule } from "./liabilities/liabilities.module";
import { BudgetAllocationsModule } from "./budget-allocations/budget-allocations.module";
import { FundRequestsModule } from "./fund-requests/fund-requests.module";
import { TaxTypesModule } from "./tax-types/tax-types.module";
import { TaxObligationsModule } from "./tax-obligations/tax-obligations.module";
import { ReceivablesModule } from "./receivables/receivables.module";
import { AssetDepreciationModule } from "./asset-depreciation/asset-depreciation.module";

@Module({
  imports: [
    AuthModule,

    // ===== Accounting Sub Domains =====
    CashAccountsModule,         
    EquityTransactionsModule,
    AccountingSettingModule,    
    BudgetsModule,
    CashLedgerModule,
    ExpenseRecordsModule,
    IncomeRecordsModule,
    CashTransfersModule,
    LiabilitiesModule,
    BudgetAllocationsModule,
    FundRequestsModule,
    TaxTypesModule,
    TaxObligationsModule,
    ReceivablesModule,
    AssetDepreciationModule,
  ],

  providers: [
    // 🔒 Company context (global for accounting domain)
    CompanyGuard,
  ],
})
export class AccountingModule {}
