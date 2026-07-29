//=================================================
// D:\aruna\apps\api\src\koperasi\rat\rat.module.ts
//=================================================

import { Module } from "@nestjs/common";
import { RatController } from "./rat.controller";
import { RatService } from "./rat.service";
import { RatJadwalController } from "./rat-jadwal.controller";
import { RatJadwalService } from "./rat-jadwal.service";
import { RatVotingController } from "./rat-voting.controller";
import { RatVotingService } from "./rat-voting.service";
import { RatKeputusanController } from './rat-keputusan.controller';
import { RatKeputusanService } from './rat-keputusan.service';

@Module({
  controllers: [
    RatController,
    RatJadwalController,
    RatVotingController,
    RatKeputusanController,
  ],
  providers: [
    RatService,
    RatJadwalService,
    RatVotingService,
    RatKeputusanService,
  ],
})
export class RatModule {}