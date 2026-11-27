// ======================================================================
// apps/api/src/core/approval-engine/entities/approval-request.entity.ts
// ======================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";


// ======================================================================
// APPROVAL REQUEST
// ======================================================================

/**
 * Menyimpan satu instance approval
 * untuk satu transaksi bisnis.
 *
 * Struktur mengikuti tabel:
 *
 * companies.approval_requests
 *
 * Kolom:
 *
 * id
 * company_id
 * menu_id
 * reference_id
 * status
 * requester_id
 * created_at
 * updated_at
 */
@Entity({
  schema: "companies",
  name: "approval_requests",
})
@Index(
  "idx_ar_company",
  [
    "company_id",
  ],
)
@Index(
  "idx_ar_company_menu",
  [
    "company_id",
    "menu_id",
  ],
)
@Index(
  "idx_ar_reference",
  [
    "reference_id",
  ],
)
@Index(
  "idx_ar_status",
  [
    "status",
  ],
)
export class ApprovalRequest {

  // ====================================================================
  // ID
  // ====================================================================

  @PrimaryGeneratedColumn(
    "uuid",
  )
  id: string;


  // ====================================================================
  // COMPANY
  // ====================================================================

  /**
   * Company pemilik transaksi.
   */
  @Column({
    type: "uuid",
  })
  company_id: string;


  // ====================================================================
  // MENU
  // ====================================================================

  /**
   * Menu/module yang menentukan
   * konfigurasi approval.
   */
  @Column({
    type: "uuid",
  })
  menu_id: string;


  // ====================================================================
  // REFERENCE ID
  // ====================================================================

  /**
   * ID transaksi bisnis yang
   * meminta approval.
   *
   * Contoh:
   *
   * Budget ID
   * Purchase Order ID
   * Invoice ID
   * Payment ID
   */
  @Column({
    type: "uuid",
  })
  reference_id: string;


  // ====================================================================
  // STATUS
  // ====================================================================

  /**
   * Status keseluruhan approval request.
   *
   * Nilai mengikuti CHECK CONSTRAINT
   * pada database:
   *
   * pending
   * approved
   * rejected
   * cancelled
   */
  @Column({
    type: "varchar",
    length: 20,
    default: "pending",
  })
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled";


  // ====================================================================
  // REQUESTER
  // ====================================================================

  /**
   * User yang mengajukan transaksi
   * untuk approval.
   */
  @Column({
    type: "uuid",
    nullable: true,
  })
  requester_id:
    string | null;


  // ====================================================================
  // CREATED AT
  // ====================================================================

  @CreateDateColumn({
    type: "timestamp with time zone",
  })
  created_at: Date;


  // ====================================================================
  // UPDATED AT
  // ====================================================================

  @UpdateDateColumn({
    type: "timestamp with time zone",
  })
  updated_at: Date;
}
