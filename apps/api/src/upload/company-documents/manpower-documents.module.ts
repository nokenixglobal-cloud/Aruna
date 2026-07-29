//============================================================================
// D:\aruna\apps\api\src\upload\company-documents\manpower-documents.module.ts
//============================================================================

//============================================================================
// manpower-documents.module.ts (FINAL - CLEAN & SAFE)
//============================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ManpowerDocument } from './entities/manpower-document.entity';
import { ManpowerDocumentsService } from './manpower-documents.service';
import { ManpowerDocumentsController } from './manpower-documents.controller';

// 👉 entity sumber company_id
import { Manpower } from '../../company-hrd/manpower/entities/manpower.entity';

@Module({
  imports: [
    // WAJIB: daftarkan SEMUA entity yang dipakai di service
    TypeOrmModule.forFeature([
      ManpowerDocument,
      Manpower,
    ]),
  ],
  controllers: [ManpowerDocumentsController],
  providers: [ManpowerDocumentsService],

  // 👉 export supaya bisa dipakai module upload lain / approval / audit
  exports: [ManpowerDocumentsService],
})
export class ManpowerDocumentsModule {}