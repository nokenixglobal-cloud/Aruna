//===========================================================
// D:\aruna\apps\api\src\wilayah\entities\provinsi.entity.ts
//===========================================================

import { Entity, Column, PrimaryColumn } from "typeorm";

@Entity({ schema: "wilayah", name: "provinsi" })
export class Provinsi {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;
}
