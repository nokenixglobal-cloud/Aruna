//=======================================================================================
// apps/api/src/company/accounting/tax-types/entities/tax-type.entity.ts
//=======================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "finance",
  name: "tax_types",
})
export class TaxType {
  /* =========================================================
     PRIMARY KEY
  ========================================================= */

  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* =========================================================
     COMPANY
  ========================================================= */

  @Index()
  @Column({
    name: "company_id",
    type: "uuid",
  })
  companyId: string;

  /* =========================================================
     TAX CLASSIFICATION
  ========================================================= */

  @Column({
    name: "code",
    type: "varchar",
    length: 50,
  })
  code: string;

  @Index()
  @Column({
    name: "category",
    type: "varchar",
    length: 20,
  })
  category: string; // PPN / PPh

  @Column({
    name: "type",
    type: "varchar",
    length: 50,
  })
  type: string; // PPN, PPh21, PPh22, PPh23, PPh4_2, PPh26, dst.

  @Column({
    name: "name",
    type: "varchar",
    length: 150,
  })
  name: string;

	@Column({
		name: "rate",
		type: "numeric",
		precision: 8,
		scale: 4,
		nullable: true,
	})
	rate?: number | null;

  @Column({
    name: "description",
    type: "text",
    nullable: true,
  })
  description?: string | null;

  /* =========================================================
     STATUS
  ========================================================= */

  @Column({
    name: "is_active",
    type: "boolean",
    default: true,
  })
  isActive: boolean;

  /* =========================================================
     TIMESTAMPS
  ========================================================= */

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp without time zone",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp without time zone",
  })
  updatedAt: Date;
}