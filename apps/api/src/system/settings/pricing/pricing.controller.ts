// ===================================================================
// D:\aruna\apps\api\src\system\settings\pricing\pricing.controller.ts
// ===================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { PricingService } from './pricing.service';
import { CreatePricingDto } from './dto/create-pricing.dto';
import { UpdatePricingDto } from './dto/update-pricing.dto';

@Controller('system/settings/pricing')
export class PricingController {
  constructor(private readonly service: PricingService) {}

  @Get('bidang')
  @HttpCode(HttpStatus.OK)
  findAllBidang() {
    return this.service.findAll();
  }

  @Post('bidang')
  @HttpCode(HttpStatus.CREATED)
  createOrUpdateBidang(@Body() dto: CreatePricingDto) {
    return this.service.createOrUpdate(dto);
  }

  @Patch('bidang/:id')
  @HttpCode(HttpStatus.OK)
  updateBidangById(
    @Param('id') id: string,
    @Body() dto: UpdatePricingDto,
  ) {
    return this.service.updateById(id, dto);
  }
  
  // ================= GET BY ID ================= //
  @Get('bidang/:id')
  @HttpCode(HttpStatus.OK)
  findOneBidang(@Param('id') id: string) {
    return this.service.findOneById(id);
  }

  @Delete('bidang/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeBidang(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
