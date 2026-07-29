//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\employee-requests.service.ts
//=================================================================================

import {
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import { Pool } from "pg";
import { EmployeeRequestsRepository } from "./employee-requests.repository";
import { ApprovalService } from "../../approvals/approval.service";
import { ApprovalEntityType } from "../../approvals/dto/approve.dto";

@Injectable()
export class EmployeeRequestsService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  constructor(
    private readonly repo: EmployeeRequestsRepository,
    private readonly approvalService: ApprovalService
  ) {}

  // ================= CREATE =================
  async create(user: any, dto: any) {
    const client = await this.pool.connect();

    try {
      const manpowerResult = await client.query(
        `
        SELECT id, company_id
        FROM companies.company_manpower
        WHERE user_id = $1
          AND is_active = true
        LIMIT 1
        `,
        [user.id]
      );

      if (manpowerResult.rowCount === 0) {
        throw new BadRequestException("Manpower tidak ditemukan");
      }

      const manpower = manpowerResult.rows[0];

      const request = await this.repo.createAndSave({
        ...dto,
        company_id: manpower.company_id,
        manpower_id: manpower.id,
        created_by: user.id,
      });

      await this.approvalService.request(
        manpower.company_id,
        user.id,
        {
          entity_type: ApprovalEntityType.EMPLOYEE_REQUEST,
          entity_id: request.id,
        }
      );

      return request;
    } finally {
      client.release();
    }
  }

  // ================= FIND MY =================
  async findMyRequests(user: any) {
    const client = await this.pool.connect();

    try {
      const manpowerResult = await client.query(
        `
        SELECT id
        FROM companies.company_manpower
        WHERE user_id = $1
          AND is_active = true
        LIMIT 1
        `,
        [user.id]
      );

      if (manpowerResult.rowCount === 0) {
        return [];
      }

      const manpowerId = manpowerResult.rows[0].id;

      return this.repo.findByManpower(manpowerId);
    } finally {
      client.release();
    }
  }

  // ================= FIND ONE (FOR APPROVAL CENTER) =================
  async findOne(id: string, user: any) {
    const data = await this.repo.findById(id);

    if (!data) {
      throw new BadRequestException("Data tidak ditemukan");
    }

    return data;
  }
}