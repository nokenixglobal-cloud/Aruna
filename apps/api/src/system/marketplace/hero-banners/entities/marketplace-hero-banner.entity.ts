import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "system", name: "marketplace_hero_banners" })
export class MarketplaceHeroBannerEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 160, nullable: true })
  title: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  subtitle: string | null;

  @Column({ type: "varchar", length: 600 })
  image_url: string;

  @Column({ type: "varchar", length: 200, nullable: true })
  image_alt: string | null;

  @Column({ type: "varchar", length: 80, nullable: true })
  button_text: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  button_url: string | null;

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
