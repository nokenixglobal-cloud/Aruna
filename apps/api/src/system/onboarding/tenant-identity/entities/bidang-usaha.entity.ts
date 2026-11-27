//=============================================================================
// apps/api/src/tenant/tenant-identity/entities/bidang-usaha.entity.ts
//=============================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from "typeorm";

@Entity({
  schema: "master",
  name: "bidang_usaha",
})
export class BidangUsahaEntity {
  // =====================================================
  // PRIMARY KEY
  // =====================================================

  @PrimaryGeneratedColumn("uuid", {
    name: "id",
  })
  id: string;

  // =====================================================
  // BASIC
  // =====================================================

  @Column({
    name: "kode",
  })
  kode: string;

  @Column({
    name: "nama",
  })
  nama: string;

  // =====================================================
  // ICON
  // =====================================================

  @Column({
    name: "icon",
    type: "text",
    nullable: true,
  })
  icon: string | null;

  // =====================================================
  // KETERANGAN
  // =====================================================

  @Column({
    name: "keterangan",
    type: "text",
    nullable: true,
  })
  keterangan?: string | null;

  // =====================================================
  // SORT
  // =====================================================

  @Column({
    name: "sort_order",
    type: "integer",
    nullable: true,
  })
  sort_order?: number | null;

  // =====================================================
  // STATUS
  // =====================================================

  @Column({
    name: "is_active",
    type: "boolean",
    nullable: true,
  })
  is_active?: boolean | null;

  // =====================================================
  // TIMESTAMP
  // =====================================================

  @Column({
    name: "created_at",
    type: "timestamp",
    nullable: true,
  })
  created_at?: Date | null;

  @Column({
    name: "updated_at",
    type: "timestamp",
    nullable: true,
  })
  updated_at?: Date | null;
}