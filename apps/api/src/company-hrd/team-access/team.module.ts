//==============================================
// apps\api\src\company-hrd\team\team.module.ts
//==============================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { TeamRepository } from './repositories/team.repository';

import { MenuModule } from '../../core/base-menus/menu.module';
import { ApprovalEngineModule } from '../../core/approval-engine/approval-engine.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([]),

    MenuModule,
    ApprovalEngineModule,
  ],

  controllers: [
    TeamController,
  ],

  providers: [
    TeamService,
    TeamRepository,
  ],

  exports: [
    TeamService,
  ],
})
export class TeamModule {}
