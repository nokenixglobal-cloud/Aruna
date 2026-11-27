// ===========================================================
// apps\api\src\master\pricing-bidang-usaha\pricing.module.ts
// ===========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// PRICING
import { PricingBidangUsaha } from './entities/pricing.entity';
import { PricingController } from './pricing.controller';
import { PricingService } from './pricing.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PricingBidangUsaha,
    ]),
  ],
  controllers: [
    PricingController,
  ],
  providers: [
    PricingService,
  ],
})
export class PricingModule {}