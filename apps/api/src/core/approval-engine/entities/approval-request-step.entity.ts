// ======================================================================
// apps/api/src/core/approval-engine/entities/approval-request-step.entity.ts
// ======================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { ApprovalRequest } from "./approval-request.entity";


// ======================================================================
// APPROVAL REQUEST STEP
// ======================================================================

/**
 * Menyimpan detail workflow dari satu approval request.
 *
 * Struktur mengikuti tabel:
 *
 * companies.approval_request_steps
 *
 * Kolom:
 *
 * id
 * approval_request_id
 * company_role_id
 * step_order
 * status
 * approver_id
 * acted_at
 * note
 * created_at
 * updated_at
 */
@Entity({
  schema: "companies",
  name: "approval_request_steps",
})
@Index(
  "idx_ars_request",
  [
    "approval_request_id",
  ],
)
@Index(
  "idx_ars_request_step",
  [
    "approval_request_id",
    "step_order",
  ],
)
@Index(
  "idx_ars_role",
  [
    "company_role_id",
  ],
)
@Index(
  "idx_ars_status",
  [
    "status",
  ],
)
export class ApprovalRequestStep {

  // ====================================================================
  // ID
  // ====================================================================

  @PrimaryGeneratedColumn(
    "uuid",
  )
  id: string;


  // ====================================================================
  // APPROVAL REQUEST
  // ====================================================================

  /**
   * Approval request induk.
   *
   * FK:
   *
   * companies.approval_requests.id
   */
  @Column({
    type: "uuid",
  })
  approval_request_id: string;


  @ManyToOne(
    () => ApprovalRequest,
    {
      onDelete: "CASCADE",
    },
  )
  @JoinColumn({
    name: "approval_request_id",
    referencedColumnName: "id",
  })
  approval_request: ApprovalRequest;


  // ====================================================================
  // COMPANY ROLE
  // ====================================================================

  /**
   * Role yang ditugaskan melakukan approval.
   *
   * FK:
   *
   * core.company_roles.id
   */
  @Column({
    type: "uuid",
  })
  company_role_id: string;


  // ====================================================================
  // STEP ORDER
  // ====================================================================

  /**
   * Urutan workflow.
   *
   * SEQ:
   *
   * Role A → 1
   * Role B → 2
   * Role C → 3
   *
   * PAR:
   *
   * Role A → 1
   * Role B → 1
   * Role C → 1
   */
  @Column({
    type: "integer",
  })
  step_order: number;


  // ====================================================================
  // STATUS
  // ====================================================================

  /**
   * Status step.
   *
   * Nilai mengikuti CHECK CONSTRAINT database:
   *
   * pending
   * approved
   * rejected
   */
  @Column({
    type: "varchar",
    length: 20,
    default: "pending",
  })
  status:
    | "pending"
    | "approved"
    | "rejected";


  // ====================================================================
  // APPROVER
  // ====================================================================

  /**
   * User yang benar-benar melakukan
   * approve / reject.
   *
   * company_role_id
   *     = role yang ditugaskan
   *
   * approver_id
   *     = user yang menjalankan approval
   */
  @Column({
    type: "uuid",
    nullable: true,
  })
  approver_id:
    string | null;


  // ====================================================================
  // ACTED AT
  // ====================================================================

  /**
   * Waktu approve / reject.
   */
  @Column({
    type: "timestamp with time zone",
    nullable: true,
  })
  acted_at: Date | null;


  // ====================================================================
  // NOTE
  // ====================================================================

  /**
   * Catatan dari approver.
   */
  @Column({
    type: "text",
    nullable: true,
  })
  note: string | null;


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

