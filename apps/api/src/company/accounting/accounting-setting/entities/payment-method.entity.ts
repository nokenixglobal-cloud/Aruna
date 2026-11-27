//=====================================================================================
// apps/api/src/company/accounting/accounting-setting/entities/payment-method.entity.ts
//=====================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  name: "payment_methods",
  schema: "finance",
})
@Index(["company_id"])
@Index(["tenant_id"])
@Index(["company_id", "code"], {
  unique: true,
})
@Index(["tenant_id", "code"], {
  unique: true,
})
export class PaymentMethod {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // =====================================================
  // SCOPE
  // SYSTEM / COMPANY / UNIT
  // =====================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id: string | null;

  // =====================================================
  // TENANT SCOPE
  // =====================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id: string | null;

  // =====================================================
  // DATA
  // =====================================================

  @Column({
    type: "varchar",
    length: 100,
  })
  code: string;

  @Column({
    type: "varchar",
    length: 150,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 50,
  })
  type: string;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  icon?: string;  

  @Column({
    type: "text",
    nullable: true,
  })
  description?: string;

  // =====================================================
  // STATUS
  // =====================================================

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @Column({
    type: "boolean",
    default: false,
  })
  is_public: boolean;

  // =====================================================
  // TIMESTAMP
  // =====================================================

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;
}