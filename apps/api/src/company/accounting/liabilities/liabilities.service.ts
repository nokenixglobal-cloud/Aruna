//============================================================================
// D:\aruna\apps\api\src\company\accounting\liabilities\liabilities.service.ts
//============================================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { CreateLiabilityDto } from "./dto/create-liability.dto";

@Injectable()
export class LiabilitiesService {
  constructor(private readonly dataSource: DataSource) {}

  /* =====================================================
   * CREATE LIABILITIES
   * ===================================================== */
  async create(
    dto: CreateLiabilityDto,
    tenantId: string,
    companyId: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      /* ========= 1️⃣ INSERT LIABILITIES (MASTER) ========= */
      const [liability] = await manager.query(
        `
        INSERT INTO finance.liabilities (
          tenant_id,
          company_id,
          category,
          creditor_name,
          transaction_date,
          due_date,
          principal_amount,
          outstanding_amount,
          cash_account_id,
          loan_detail,
          description,
          status,
          is_active
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10,'ACTIVE',true
        )
        RETURNING *
        `,
        [
          tenantId,
          companyId,
          dto.category,
          dto.creditor_name,
          dto.transaction_date,
          dto.due_date ?? null,
          dto.amount,
          dto.cash_account_id ?? null,
          dto.loan_detail ?? null,
          dto.description ?? null,
        ],
      );

      /* ========= 2️⃣ CASH LEDGER (PINJAMAN CAIR) ========= */
      if (dto.cash_account_id) {
        await manager.query(
          `
          INSERT INTO finance.cash_ledger (
            account_id,
            company_id,
            source_type,
            source_owner_id,
            amount_in,
            amount_out,
            dc_flag,
            description,
            posting_date
          ) VALUES (
            $1,$2,'LIABILITY',$3,$4,0,'DEBIT',$5,CURRENT_DATE
          )
          `,
          [
            dto.cash_account_id, // FK cash_accounts.id
            companyId,
            liability.id,        // source_owner_id
            dto.amount,
            "Pencairan pinjaman / hutang",
          ],
        );
      }

      return liability;
    });
  }

  /* =====================================================
   * FIND ALL LIABILITIES (UNTUK HALAMAN LIST)
   * ===================================================== */
	async findAll(companyId: string, tenantId: string) {
		return this.dataSource.query(
			`
			SELECT
				id,
				transaction_date,
				creditor_name,
				category,
				principal_amount,
				outstanding_amount,
				due_date,
				CASE
					WHEN outstanding_amount <= 0 THEN 'PAID'
					WHEN due_date IS NOT NULL
							AND due_date < CURRENT_DATE
							AND outstanding_amount > 0
						THEN 'OVERDUE'
					ELSE 'ACTIVE'
				END AS status
			FROM finance.liabilities
			WHERE company_id = $1
				AND tenant_id = $2
				AND is_active = true
			ORDER BY transaction_date DESC
			`,
			[companyId, tenantId],
		);
	}
}
