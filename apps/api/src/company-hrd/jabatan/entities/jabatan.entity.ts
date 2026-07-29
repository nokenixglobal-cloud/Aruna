//=====================================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\entities\jabatan.entity.ts
//=====================================================================
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity({
  schema: 'companies',
  name: 'company_jabatan',
})
@Index(['company_id', 'name'], { unique: true }) // ⬅ cegah duplikasi jabatan per company
export class Jabatan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid' })
  company_id: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({
    type: 'smallint',
    default: 1,
  })
  level: number;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'now()',
  })
  updated_at: Date;
}
