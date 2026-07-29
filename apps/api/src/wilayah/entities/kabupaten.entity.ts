//===========================================================
// D:\aruna\apps\api\src\wilayah\entities\kabupaten.entity.ts
//===========================================================

import { Entity, Column, PrimaryColumn } from "typeorm";

@Entity({ schema: "wilayah", name: "kabupaten" })
export class Kabupaten {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @Column()
  provinsi_id: string;
}
