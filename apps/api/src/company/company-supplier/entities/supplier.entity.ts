//==================================================================
// apps\api\src\company\company-supplier\entities\supplier.entity.ts
//==================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ name: "suppliers", schema: "companies" })
export class SupplierEntity {
  @PrimaryGeneratedColumn("uuid")
  supplier_uuid: string;

  @Column("uuid", { nullable: true })
  company_id: string | null;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 50, nullable: true })
  phone?: string;

  @Column({ length: 150, nullable: true })
  email?: string;

  @Column({ type: "text", nullable: true })
  address?: string;

  @Column({ length: 50, default: "supplier" })
  type?: string;

  @Column({ default: true })
  is_active?: boolean;

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
