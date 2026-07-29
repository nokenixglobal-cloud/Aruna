//==============================================================
// D:\aruna\apps\api\src\marketplace\brands\brands.module.ts
//==============================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BrandsService } from './brands.service';
import { BrandsController } from './brands.controller';
import { BrandsEntity } from './entities/brands.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BrandsEntity]),
  ],
  controllers: [BrandsController],
  providers: [BrandsService],
  exports: [BrandsService, TypeOrmModule], // 🔥 supaya bisa dipakai module lain
})
export class BrandsModule {}