//======================================================
// D:\aruna\apps\api\src\wilayah\entities\desa.entity.ts
//======================================================

import { Entity, Column, PrimaryColumn } from "typeorm";

@Entity({ schema: "wilayah", name: "desa" })
export class Desa {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @Column()
  kecamatan_id: string;
}
