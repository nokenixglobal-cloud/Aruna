//=====================================================
// D:\aruna\apps\api\src\settings\roles\roles.module.ts
//=====================================================

import { Module } from '@nestjs/common';
import { RolesController } from './controllers/roles.controller';
import { RolesService } from './services/roles.service';
import { RolesRepository } from './repositories/roles.repository';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [RolesController],
  providers: [
    RolesService,
    RolesRepository, // ⬅️ WAJIB
  ],
})
export class RolesModule {}
