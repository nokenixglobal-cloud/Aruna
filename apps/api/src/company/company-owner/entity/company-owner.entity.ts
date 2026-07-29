//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\entity\company-owner.entity.ts
//=====================================================================
import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "companies", name: "company_owners" })
export class CompanyOwner {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  company_id: string;

  @Column({ length: 150 })
  full_name: string;

  @Column({ length: 32, nullable: true })
  nik?: string;

  @Column({ length: 32, nullable: true })
  npwp?: string;

  @Column({ length: 100, nullable: true })
  birth_place?: string;

  @Column({ type: "date", nullable: true })
  birth_date?: Date;

  @Column({ type: "text", nullable: true })
  address?: string;

  @Column()
  ownership_role: "PEMEGANG_SAHAM" | "PENDIRI";

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: "timestamp", default: () => "now()" })
  created_at: Date;

  @Column({ type: "timestamp", default: () => "now()" })
  updated_at: Date;
}
