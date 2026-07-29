//===========================================================================
// D:\aruna\apps\api\src\sales\customer-types\entities\customer-type.entity.ts
//===========================================================================

import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "customer_types", schema: "sales" })
export class CustomerType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  unit_uuid: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  code?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: "numeric", default: 0 })
  default_discount: number;

  @Column({ type: "numeric", default: 0 })
  credit_limit: number;

  @Column({ type: "int", default: 0 })
  payment_term: number;

  @Column({ default: true })
  is_active: boolean;
}