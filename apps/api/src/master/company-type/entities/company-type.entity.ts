//=====================================================================
// apps/api/src/master/company-type/entities/company-type.entity.ts
//=====================================================================

import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";


@Entity({
  schema: "settings",
  name: "company_types",
})
export class CompanyTypeEntity {


  @PrimaryColumn({
    type: "uuid",
  })
  id: string;


  @Column({
    type: "varchar",
    length: 20,
  })
  kode: string;


  @Column({
    type: "varchar",
    length: 100,
  })
  nama: string;


  @Column({
    type: "text",
    nullable: true,
  })
  description?: string;


  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;


  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;


  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;

}