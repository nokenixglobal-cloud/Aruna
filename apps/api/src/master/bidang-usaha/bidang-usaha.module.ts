//==================================================================
// apps/api/src/system/bidang-usaha/bidang-usaha.module.ts
//==================================================================

import {
  Module,
} from "@nestjs/common";

import { TypeOrmModule } from "@nestjs/typeorm";
import { BidangUsahaEntity } from "./entities/bidang-usaha.entity";
import { BidangUsahaController } from "./bidang-usaha.controller";
import { BidangUsahaPublicController } from "./bidang-usaha.public.controller";
import { BidangUsahaService } from "./bidang-usaha.service";
import { MenuBidangUsahaEntity } from "@/core/menu-bidang-usaha/entities/menu-bidang-usaha.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BidangUsahaEntity,
      MenuBidangUsahaEntity,
    ]),
  ],

  controllers: [
    BidangUsahaController,
    BidangUsahaPublicController,
  ],

  providers: [
    BidangUsahaService,
  ],

  exports: [
    BidangUsahaService,
    TypeOrmModule,
  ],
})
export class BidangUsahaModule {}