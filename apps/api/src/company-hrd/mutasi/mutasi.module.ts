//==========================================================
// D:\aruna\apps\api\src\company-hrd\mutasi\mutasi.module.ts
//==========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mutasi } from './entities/mutasi.entity';
import { MutasiController } from './mutasi.controller';
import { MutasiService } from './mutasi.service';
import { MutasiRepository } from './repositories/mutasi.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Mutasi])],
  controllers: [MutasiController],
  providers: [MutasiService, MutasiRepository],
  exports: [MutasiService],  
})
export class MutasiModule {}