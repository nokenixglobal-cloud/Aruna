//=====================================================================================
// apps\api\src\modules\inventory\population-source\entities\population-source.entity.ts
//=====================================================================================
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "inventory",
  name: "population_source_types",
})
export class PopulationSource {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid", nullable: true })
  unit_uuid?: string;

  @Column({ length: 50 })
  code: string;

  @Column({ length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_system: boolean;

  @Column({ type: "int", default: 0 })
  sort_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({
    type: "timestamp",
    nullable: true,
  })
  deleted_at?: Date;
}