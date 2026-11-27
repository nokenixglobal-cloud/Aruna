//===========================================================================
// apps\api\src\sales\customer-types\entities\customer-type.entity.ts
//===========================================================================

import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "customer_types",
  schema: "sales",
})
export class CustomerType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* ================= OWNERSHIP ================= */

  // Company owner atau NULL jika dimiliki Tenant
  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id?: string | null;

  // Tenant owner atau NULL jika dimiliki Company
  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id?: string | null;

  /* ================= UNIT ================= */

  // Hanya digunakan oleh Customer Type milik Company
  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid?: string | null;

  /* ================= BASIC ================= */

  @Column({
    type: "text",
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  code?: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  description?: string | null;

  /* ================= BUSINESS ================= */

  @Column({
    type: "numeric",
    default: 0,
  })
  default_discount: number;

  @Column({
    type: "numeric",
    default: 0,
  })
  credit_limit: number;

  @Column({
    type: "int",
    default: 0,
  })
  payment_term: number;

  /* ================= STATUS ================= */

  @Column({
    default: true,
  })
  is_active: boolean;
}