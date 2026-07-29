//=======================================================
// D:\aruna\apps\api\src\company-hrd\team\team.module.ts
//=======================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { TeamRepository } from './repositories/team.repository';

@Module({
  imports: [
    // Jika nanti pakai Entity, tinggal tambahkan di sini
    TypeOrmModule.forFeature([]),
  ],
  controllers: [TeamController],
  providers: [TeamService, TeamRepository],
  exports: [TeamService],
})
export class TeamModule {}