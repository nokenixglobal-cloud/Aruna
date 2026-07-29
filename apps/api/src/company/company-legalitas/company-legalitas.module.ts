//============================================================================
// D:\aruna\apps\api\src\company\company-legalitas\company-legalitas.module.ts
//============================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// ===== ENTITIES =====
import { CompanyLegalitas } from './entities/company-legalitas.entity';
import { CompanyLegalitasType } from './entities/company-legalitas-types.entity';

// ===== SERVICES =====
import { CompanyLegalitasService } from './company-legalitas.service';
import { CompanyLegalitasTypesService } from './company-legalitas-types.service';

// ===== CONTROLLERS =====
import { CompanyLegalitasController } from './company-legalitas.controller';
import { CompanyLegalitasTypesController } from './company-legalitas-types.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyLegalitas,
      CompanyLegalitasType, // ⬅️ tambah types
    ]),
  ],
  controllers: [
    CompanyLegalitasController,
    CompanyLegalitasTypesController, // ⬅️ tambah controller
  ],
  providers: [
    CompanyLegalitasService,
    CompanyLegalitasTypesService, // ⬅️ tambah service
  ],
  exports: [
    CompanyLegalitasService,
    CompanyLegalitasTypesService, // ⬅️ export kalau dipakai module lain
  ],
})
export class CompanyLegalitasModule {}