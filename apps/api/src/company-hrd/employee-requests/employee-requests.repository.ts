import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { EmployeeRequest } from "./entities/employee-request.entity";

@Injectable()
export class EmployeeRequestsRepository {
  constructor(
    @InjectRepository(EmployeeRequest)
    private readonly repo: Repository<EmployeeRequest>,
  ) {}

  async findByManpower(manpowerId: string) {
    return this.repo.query(
      `SELECT er.id, er.request_type, er.request_date, er.reason,
              er.overtime_start, er.overtime_end, er.overtime_minutes,
              er.approval_status, er.created_at
       FROM companies.company_employee_requests er
       WHERE er.manpower_id = $1::uuid AND er.deleted_at IS NULL
       ORDER BY er.created_at DESC`,
      [manpowerId],
    );
  }

  async findByCompany(companyId: string) {
    return this.repo.query(
      `SELECT er.id, er.company_id, er.manpower_id, er.request_type,
              er.request_date, er.reason, er.overtime_start, er.overtime_end,
              er.overtime_minutes, er.approval_status, er.created_at,
              mp.nama, mp.email, j.name AS jabatan_name,
              CASE WHEN mp.penempatan_type = 'unit' AND mp.unit_usaha_id IS NOT NULL
                THEN COALESCE(u.unit_name, 'Unit Usaha')
                ELSE 'Kantor Pusat'
              END AS penempatan_name
       FROM companies.company_employee_requests er
       INNER JOIN companies.company_manpower mp ON mp.id = er.manpower_id
       LEFT JOIN companies.company_jabatan j ON j.id = mp.jabatan_id
       LEFT JOIN companies.company_units u
         ON u.unit_uuid = mp.unit_usaha_id AND u.company_id = mp.company_id
       WHERE er.company_id = $1::uuid AND er.deleted_at IS NULL
       ORDER BY er.created_at DESC
       LIMIT 500`,
      [companyId],
    );
  }

  async findById(id: string) {
    const rows = await this.repo.query(
      `SELECT er.id, er.company_id, er.manpower_id, er.request_type,
              er.request_date, er.reason, er.overtime_start, er.overtime_end,
              er.overtime_minutes, er.input_source, er.created_by, er.created_at,
              er.approval_status, mp.nama, mp.email, mp.no_hp
       FROM companies.company_employee_requests er
       LEFT JOIN companies.company_manpower mp ON mp.id = er.manpower_id
       WHERE er.id = $1::uuid AND er.deleted_at IS NULL
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }
}
