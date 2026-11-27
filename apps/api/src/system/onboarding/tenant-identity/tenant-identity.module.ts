//====================================================================
// apps\api\src\tenant\tenant-identity\tenant-identity.module.ts
//====================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TenantEntity } from './entities/tenant-entity';
import { BidangUsahaEntity } from './entities/bidang-usaha.entity';

import { Provinsi } from '../../../wilayah/entities/provinsi.entity';
import { Kabupaten } from '../../../wilayah/entities/kabupaten.entity';
import { Kecamatan } from '../../../wilayah/entities/kecamatan.entity';
import { Desa } from '../../../wilayah/entities/desa.entity';

import { TenantIdentityService } from './tenant-identity.service';
import { TenantIdentityController } from './tenant-identity.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TenantEntity,
      BidangUsahaEntity,

      // 🔥 WILAYAH
      Provinsi,
      Kabupaten,
      Kecamatan,
      Desa,
    ]),
  ],
  controllers: [TenantIdentityController],
  providers: [TenantIdentityService],
  exports: [TenantIdentityService],
})
export class TenantIdentityModule {}
