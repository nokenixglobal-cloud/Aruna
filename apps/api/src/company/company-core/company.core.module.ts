//==================================================================
// D:\aruna\apps\api\src\company\company-core\company.core.module.ts
//==================================================================

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { CompanyCoreService } from './company.core.service';
import { CompanyCoreController } from './company.core.controller';

// ambil semua HRD (jabatan, manpower, dll) lewat modul
import { HrdModule } from '../../company-hrd/hrd.module';

@Module({
  imports: [
    DatabaseModule,
    HrdModule,          
  ],
  controllers: [
    CompanyCoreController,
  ],
  providers: [
    CompanyCoreService,     
    // HRD providers tidak perlu di sini ✔
  ],
  exports: [
    CompanyCoreService,     // dipakai modul lain ✔
  ],
})
export class CompanyCoreModule {}
