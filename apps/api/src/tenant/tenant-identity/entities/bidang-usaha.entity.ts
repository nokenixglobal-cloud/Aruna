//=============================================================================
// D:\aruna\apps\api\src\tenant\tenant-identity\entities\bidang-usaha.entity.ts
//=============================================================================

import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ schema: 'operations', name: 'bidang_usaha' })
export class BidangUsahaEntity {
  @PrimaryColumn('uuid')
  sector_uuid: string;

  @Column({ name: 'nama', type: 'varchar', length: 200 })
  nama: string;
}
