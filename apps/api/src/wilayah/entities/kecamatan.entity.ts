//===========================================================
// D:\aruna\apps\api\src\wilayah\entities\kecamatan.entity.ts
//===========================================================

import { Entity, Column, PrimaryColumn } from "typeorm";

@Entity({ schema: "wilayah", name: "kecamatan" })
export class Kecamatan {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @Column()
  kabupaten_id: string;
}
