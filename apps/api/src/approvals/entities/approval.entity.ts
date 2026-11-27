//=================================================
// apps\api\src\approvals\entities\approval.entity.ts
//=================================================
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export type ApprovalEntityType =
  | 'setup_draft'
  | 'setup_draft_verification'
  | 'tenant_onboarding_request';

export type ApprovalStatus =
  | 'pending'
  | 'approved'
  | 'rejected';

@Entity('approvals')
export class Approval {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  company_id: string;

  @Column()
  entity_type: ApprovalEntityType;

  @Column()
  entity_id: string;

  @Column({ default: 'pending' })
  status: ApprovalStatus;

  @Column({ nullable: true })
  requested_by?: number;

  @Column({ nullable: true })
  approved_by?: number;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @Column({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @CreateDateColumn()
  created_at: Date;
}
