//================================================================
// D:\aruna\apps\api\src\sales\sales.voucher\voucher.controller.ts
//================================================================

import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { VoucherService } from './voucher.service';
import { CreateVoucherTemplateDto } from './dto/create-voucher-template.dto';
import { GenerateVoucherDto } from './dto/generate-voucher.dto';
import { RedeemVoucherDto } from './dto/redeem-voucher.dto';

@Controller('sales/vouchers')
export class VoucherController {
  constructor(private readonly service: VoucherService) {}

  // ==============================
  // CREATE TEMPLATE
  // ==============================
  @Post('template')
  async createTemplate(@Body() dto: CreateVoucherTemplateDto) {
    const data = await this.service.createTemplate(dto);
    return {
      success: true,
      message: 'Voucher template created',
      data,
    };
  }

  // ==============================
  // GENERATE VOUCHER CODES
  // ==============================
  @Post('generate')
  async generate(@Body() dto: GenerateVoucherDto) {
    const data = await this.service.generateCodes(dto.template_id);
    return {
      success: true,
      message: 'Voucher codes generated',
      data,
    };
  }
	
	// ==============================
	// GET PUBLIC VOUCHER DETAIL
	// ==============================
	@Get('/public/:id')
	async getPublicVoucher(@Param('id') id: string) {
		const data = await this.service.findPublicById(id);

		return {
			success: true,
			data,
		};
	}

  // ==============================
  // GET VOUCHERS BY EVENT  ⭐ FIX
  // ==============================
  @Get('event/:eventId')
  async findByEvent(@Param('eventId') eventId: string) {
    const data = await this.service.findByEvent(eventId);

    return {
      success: true,
      count: data.length,
      data,
    };
  }

  // ==============================
  // REDEEM VOUCHER
  // ==============================
  @Post('redeem')
  async redeem(@Body() dto: RedeemVoucherDto) {
    const data = await this.service.redeem(dto);
    return {
      success: true,
      message: 'Voucher redeemed successfully',
      data,
    };
  }
}
