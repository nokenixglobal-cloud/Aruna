//=====================================================================
// apps/api/src/master/bidang-usaha/entities/bidang-usaha.entity.ts
//=====================================================================

import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "master",
  name: "bidang_usaha",
})
export class BidangUsahaEntity {

  @PrimaryColumn({
    type: "uuid",
  })
  id: string;

  @Column({
    type: "varchar",
    length: 50,
  })
  kode: string;

  @Column({
    type: "varchar",
    length: 150,
  })
  nama: string;

  @Column({
    type: "text",
    nullable: true,
  })
  keterangan?: string;

  @Column({
    type: "varchar",
    nullable: true,
  })
  icon?: string;

  @Column({
    type: "integer",
    default: 0,
  })
  sort_order: number;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;

}