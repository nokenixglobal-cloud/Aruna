//=================================================================================================
// D:\aruna\apps\api\src\marketplace\product-configuration\entities\product-configuration.entity.ts
// //==============================================================================================

import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "production", name: "product_configuration" })
export class ProductConfiguration {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid", nullable: true })
  unit_uuid?: string;

  @Column({ type: "uuid", nullable: true })
  tenant_id?: string;

  @Column({ type: "uuid" })
  product_type_id: string;

  @Column({ type: "uuid", nullable: true })
  product_category_id: string | null;

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: "timestamp", default: () => "now()" })
  created_at: Date;

  @Column({ type: "timestamp", default: () => "now()" })
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at: Date | null;
}
