//===============================================================================
// apps\api\src\company-hrd\employee-requests\entities\employee-request.entity.ts
//===============================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from "typeorm";

@Entity({ schema: "companies", name: "company_employee_requests" })
export class EmployeeRequest {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  manpower_id: string;

  @Column({ type: "varchar", length: 20 })
  request_type: "OVERTIME" | "IZIN" | "CUTI";

  @Column({ type: "date" })
  request_date: string;

  @Column({ type: "text", nullable: true })
  reason?: string;

  @Column({ type: "timestamp", nullable: true })
  overtime_start?: Date;

  @Column({ type: "timestamp", nullable: true })
  overtime_end?: Date;

  @Column({ type: "int", default: 0 })
  overtime_minutes: number;

  @Column({ type: "varchar", length: 20, default: "pending" })
  approval_status: "pending" | "approved" | "rejected";

  @Column({ type: "varchar", length: 20, default: "web" })
  input_source: string;

  @Column({ type: "uuid", nullable: true })
  created_by?: string;

  @Column({ type: "uuid", nullable: true })
  updated_by?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at?: Date;
}
