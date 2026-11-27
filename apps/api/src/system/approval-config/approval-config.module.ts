// ==========================================================
// apps/api/src/system/approval-config/approval-config.module.ts
// ==========================================================

import {
  Module,
} from '@nestjs/common';

import {
  TypeOrmModule,
} from '@nestjs/typeorm';

import { ApprovalConfigController } from './approval-config.controller';
import { ApprovalConfigService } from './approval-config.service';
import { ApprovalConfigRepository } from './repositories/approval-config.repository';
import { ApprovalConfig } from './entities/approval-config.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApprovalConfig,
    ]),
  ],

  controllers: [
    ApprovalConfigController,
  ],

  providers: [
    ApprovalConfigService,
    ApprovalConfigRepository,
  ],

  exports: [
    ApprovalConfigService,
    ApprovalConfigRepository,
  ],
})
export class ApprovalConfigModule {}