//============================================================
// D:\aruna\apps\api\src\sales\sales.voucher\voucher.module.ts
//============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VoucherTemplate } from './entities/voucher-template.entity';
import { VoucherCode } from './entities/voucher-code.entity';
import { VoucherService } from './voucher.service';
import { VoucherController } from './voucher.controller';

@Module({
  imports: [TypeOrmModule.forFeature([VoucherTemplate, VoucherCode])],
  providers: [VoucherService],
  controllers: [VoucherController],
})
export class VoucherModule {}
