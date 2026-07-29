//==================================================================
// D:\aruna\apps\api\src\app-users\bootstrap\entities\user.entity.ts
//==================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity({ name: 'users', schema: 'core' })
@Index('users_email_key', ['email'], { unique: true })
export class UserEntity {
  // ==================================================
  // PRIMARY KEY
  // ==================================================
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ==================================================
  // BASIC IDENTITY
  // ==================================================
  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  name?: string;

  // ==================================================
  // TENANT RELATION (FK → core.tenants.id)
  // ==================================================
  @Column({ type: 'uuid', nullable: true })
  tenant_id?: string;

  // ==================================================
  // AUDIT
  // ==================================================
  @CreateDateColumn({
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  updated_at: Date;
}
