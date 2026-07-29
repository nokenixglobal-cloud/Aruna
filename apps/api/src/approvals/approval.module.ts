//=================================================
// src/approvals/approval.module.ts
//=================================================

import { Module } from '@nestjs/common';
import { ApprovalController } from './approval.controller';
import { ApprovalService } from './approval.service';
import { AnggotaMutasiModule } from '../koperasi/anggota-mutasi/anggota-mutasi.module';
import { MutasiModule } from '../company-hrd/mutasi/mutasi.module';

@Module({
  imports: [
    AnggotaMutasiModule,
    MutasiModule,
  ],
  controllers: [ApprovalController],
  providers: [ApprovalService],
  exports: [ApprovalService], 
})
export class ApprovalModule {}