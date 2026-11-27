//============================================================
// apps\api\src\company\company-owner\company-owner.service.ts
//============================================================

import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { CompanyOwner } from "./entity/company-owner.entity";
import { CreateCompanyOwnerDto } from "./dto/create-company-owner.dto";
import { UpdateCompanyOwnerDto } from "./dto/update-company-owner.dto";

@Injectable()
export class CompanyOwnerService {
  constructor(
    @InjectRepository(CompanyOwner)
    private readonly repo: Repository<CompanyOwner>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(companyId: string) {
    return this.dataSource.query(
      `
      WITH owner_capital AS (
        SELECT
          COALESCE(correction.party_id, equity.party_id) AS party_id,
          SUM(COALESCE(equity.amount_in, 0) - COALESCE(equity.amount_out, 0)) AS net_capital
        FROM finance.owner_equity_transactions equity
        LEFT JOIN LATERAL (
          SELECT correction.party_id
          FROM finance.owner_equity_transactions correction
          WHERE correction.company_id = equity.company_id
            AND correction.reference_type = 'CORRECTION'
            AND correction.reference_id = equity.id
          ORDER BY correction.created_at DESC
          LIMIT 1
        ) correction ON TRUE
        WHERE equity.company_id = $1::uuid
          AND COALESCE(correction.party_id, equity.party_id) IS NOT NULL
          AND equity.source_type IN ('OPENING_CAPITAL', 'CAPITAL_ADDITION', 'OWNER_INVESTMENT')
          AND COALESCE(equity.reference_type, '') <> 'CORRECTION'
        GROUP BY COALESCE(correction.party_id, equity.party_id)
      ),
      total_capital AS (
        SELECT COALESCE(SUM(GREATEST(owner_capital.net_capital, 0)), 0) AS amount
        FROM owner_capital
        INNER JOIN companies.company_owners active_owner
          ON active_owner.id = owner_capital.party_id
          AND active_owner.company_id = $1::uuid
          AND active_owner.is_active = true
      )
      SELECT
        owner.*,
        CASE
          WHEN total.amount > 0
            THEN ROUND((GREATEST(COALESCE(owner_capital.net_capital, 0), 0) * 100 / total.amount)::numeric, 4)
          ELSE NULL
        END AS ownership_percentage
      FROM companies.company_owners owner
      LEFT JOIN owner_capital ON owner_capital.party_id = owner.id
      CROSS JOIN total_capital total
      WHERE owner.company_id = $1::uuid AND owner.is_active = true
      ORDER BY owner.created_at ASC
      `,
      [companyId],
    );
  }

  create(companyId: string, dto: CreateCompanyOwnerDto) {
    const data = this.repo.create({
      ...dto,
      company_id: companyId,
    });
    return this.repo.save(data);
  }

  async update(id: string, dto: UpdateCompanyOwnerDto) {
    const current = await this.repo.findOne({ where: { id, is_active: true } });
    if (!current) throw new BadRequestException("Data pemilik perusahaan tidak ditemukan");
    return this.repo.update(id, dto);
  }

  softDelete(id: string) {
    return this.repo.update(id, { is_active: false });
  }
}
