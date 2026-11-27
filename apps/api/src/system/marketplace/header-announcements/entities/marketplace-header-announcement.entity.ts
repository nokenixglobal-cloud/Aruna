import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "system", name: "marketplace_header_announcements" })
export class MarketplaceHeaderAnnouncementEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 350 })
  message: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "integer", default: 0 })
  sort_order: number;

  @Column({ type: "timestamptz", nullable: true })
  starts_at: Date | null;

  @Column({ type: "timestamptz", nullable: true })
  ends_at: Date | null;

  @Column({ type: "uuid", nullable: true })
  created_by: string | null;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;
}
