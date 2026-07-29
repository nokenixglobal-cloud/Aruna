//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\employee-requests.repository.ts
//=================================================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { EmployeeRequest } from "./entities/employee-request.entity";

@Injectable()
export class EmployeeRequestsRepository {
  constructor(
    @InjectRepository(EmployeeRequest)
    private readonly repo: Repository<EmployeeRequest>
  ) {}

  // ================= CREATE =================
  async createAndSave(
    data: Partial<EmployeeRequest>
  ): Promise<EmployeeRequest> {
    const entity = this.repo.create(data);
    return await this.repo.save(entity);
  }

	// ================= FIND BY MANPOWER =================
	async findByManpower(manpower_id: string) {
		return await this.repo.query(
			`
			SELECT
				er.id,
				er.request_type,
				er.request_date,
				er.reason,
				er.created_at,

				COALESCE(a.status, 'pending') AS approval_status

			FROM companies.company_employee_requests er

			LEFT JOIN companies.approvals a
				ON a.entity_id = er.id
				AND a.entity_type = 'employee_request'

			WHERE er.manpower_id = $1
				AND er.deleted_at IS NULL
			ORDER BY er.created_at DESC
			`,
			[manpower_id]
		);
	}
	// ================= FIND BY ID =================
	async findById(id: string) {
		const result = await this.repo.query(
			`
			SELECT
				er.id,
				er.company_id,
				er.manpower_id,
				er.request_type,
				er.request_date,
				er.reason,
				er.overtime_start,
				er.overtime_end,
				er.overtime_minutes,
				er.input_source,
				er.created_by,
				er.created_at,

				mp.nama,
				mp.email,
				mp.no_hp,

				COALESCE(a.status, 'pending') AS approval_status

			FROM companies.company_employee_requests er

			LEFT JOIN companies.company_manpower mp
				ON mp.id = er.manpower_id

			LEFT JOIN companies.approvals a
				ON a.entity_id = er.id
				AND a.entity_type = 'employee_request'

			WHERE er.id = $1
				AND er.deleted_at IS NULL
			LIMIT 1
			`,
			[id]
		);

		return result[0];
	}
}