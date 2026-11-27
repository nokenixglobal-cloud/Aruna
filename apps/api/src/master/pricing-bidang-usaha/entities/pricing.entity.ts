// ========================================================================
// apps/api/src/master/pricing-bidang-usaha/entities/pricing.entity.ts
// ========================================================================

import {

  Entity,

  PrimaryGeneratedColumn,

  Column,

  CreateDateColumn,

  UpdateDateColumn,

} from "typeorm";

/* =====================================================
   ENTITY
===================================================== */

@Entity({

  schema: "master",

  name: "pricing_bidang_usaha",

})

export class PricingBidangUsaha {

  /* =====================================================
     PRIMARY KEY
  ===================================================== */

  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* =====================================================
     RELATION KEY
  ===================================================== */

  @Column({
    type: "uuid",
  })
  bidang_usaha_id: string;

  /* =====================================================
     BILLING
  ===================================================== */

  @Column({

    type: "varchar",

    length: 20,

    default: "YEARLY",

  })
  billing_cycle: string;

  /* =====================================================
     PRICE
  ===================================================== */

  @Column({
    type: "int",
  })
  price: number;

  @Column({

    type: "int",

    default: 0,

  })
  discount_rp: number;

  @Column({

    type: "numeric",

    precision: 5,

    scale: 2,

    default: 0,

  })
  discount_pct: number;

  @Column({

    type: "int",

    default: 0,

  })
  final_price: number;

  /* =====================================================
     STATUS
  ===================================================== */

  @Column({

    type: "boolean",

    default: true,

  })
  is_active: boolean;

  /* =====================================================
     AUDIT
  ===================================================== */

  @CreateDateColumn({
    type: "timestamptz",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamptz",
  })
  updated_at: Date;

}