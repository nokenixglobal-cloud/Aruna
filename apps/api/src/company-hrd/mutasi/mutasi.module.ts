//=================================================
// apps\api\src\company-hrd\mutasi\mutasi.module.ts
//=================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mutasi } from './entities/mutasi.entity';
import { MutasiController } from './mutasi.controller';
import { MutasiService } from './mutasi.service';
import { MutasiRepository } from './repositories/mutasi.repository';
import { ApprovalEngineModule } from '../../core/approval-engine/approval-engine.module';

@Module({
  imports: [TypeOrmModule.forFeature([Mutasi]), ApprovalEngineModule],
  controllers: [MutasiController],
  providers: [MutasiService, MutasiRepository],
  exports: [MutasiService],  
})
export class MutasiModule {}
