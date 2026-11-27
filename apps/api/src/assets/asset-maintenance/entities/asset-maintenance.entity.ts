import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CompanyAssets } from "../../company-assets/entities/company-assets.entity";

@Entity({ schema: "assets", name: "asset_maintenance" })
export class AssetMaintenance {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  asset_id: string;

  @ManyToOne(() => CompanyAssets, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "asset_id" })
  asset: CompanyAssets;

  @Column({ type: "varchar", length: 20 })
  maintenance_type: "preventive" | "corrective";

  @Column({ type: "varchar", length: 180 })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "date" })
  scheduled_date: string;

  @Column({ type: "varchar", length: 180, nullable: true })
  assigned_to: string | null;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  estimated_cost: string;

  @Column({ type: "numeric", precision: 18, scale: 2, nullable: true })
  actual_cost: string | null;

  @Column({ type: "date", nullable: true })
  started_date: string | null;

  @Column({ type: "date", nullable: true })
  completed_date: string | null;

  @Column({ type: "text", nullable: true })
  completion_note: string | null;

  @Column({ type: "boolean", default: false })
  capital_review_required: boolean;

  @Column({ type: "varchar", length: 24, default: "scheduled" })
  status: "draft" | "pending_approval" | "approved" | "rejected" | "scheduled" | "in_progress" | "completed" | "cancelled";

  @Column({ type: "uuid", nullable: true })
  created_by: string | null;

  @Column({ type: "uuid", nullable: true })
  approved_by: string | null;

  @Column({ type: "uuid", nullable: true })
  completed_by: string | null;

  @CreateDateColumn({ type: "timestamp without time zone" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp without time zone" })
  updated_at: Date;
}
