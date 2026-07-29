//==================================================================
// D:\aruna\apps\api\src\modules\production\production.controller.ts
// FULL VERSION - ARUNA TITAN PRODUCTION CONTROLLER
//==================================================================

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';

import { ProductionService } from './production.service';

import {
  ProductionListDto,
  UpdateProductionStatusDto,
} from './dto/production.dto';

@Controller('production')
export class ProductionController {
  constructor(
    private readonly service: ProductionService,
  ) {}

  //====================================================
  // GET LIST
  // GET /production/:unitId/orders
  //====================================================
  @Get(':unitId/orders')
  findAll(
    @Param('unitId') unitId: string,
    @Query() query: ProductionListDto,
  ) {
    return this.service.findAll(
      unitId,
      query,
    );
  }

  //====================================================
  // GET DETAIL (NEW MAIN ROUTE)
  // GET /production/:unitId/orders/:id
  //====================================================
  @Get(':unitId/orders/:id')
  findDetail(
    @Param('unitId') unitId: string,
    @Param('id') id: string,
  ) {
    return this.service.findOne(
      id,
      unitId,
    );
  }

  //====================================================
  // GET DETAIL LEGACY
  // GET /production/item/:id
  //====================================================
  @Get('item/:id')
  findOne(
    @Param('id') id: string,
  ) {
    return this.service.findOne(id);
  }

  //====================================================
  // START
  // PATCH /production/:id/start
  //====================================================
  @Patch(':id/start')
  start(
    @Param('id') id: string,
  ) {
    return this.service.start(id);
  }

  //====================================================
  // QC
  // PATCH /production/:id/qc
  //====================================================
  @Patch(':id/qc')
  qc(
    @Param('id') id: string,
  ) {
    return this.service.qc(id);
  }

  //====================================================
  // PACKING
  // PATCH /production/:id/packing
  //====================================================
  @Patch(':id/packing')
  packing(
    @Param('id') id: string,
  ) {
    return this.service.packing(id);
  }

  //====================================================
  // DONE
  // PATCH /production/:id/done
  //====================================================
  @Patch(':id/done')
  done(
    @Param('id') id: string,
  ) {
    return this.service.done(id);
  }

  //====================================================
  // RESET QUEUE
  // PATCH /production/:id/queue
  //====================================================
  @Patch(':id/queue')
  queue(
    @Param('id') id: string,
  ) {
    return this.service.queue(id);
  }

  //====================================================
  // UNIVERSAL STATUS
  // PATCH /production/:id/status
  //====================================================
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateProductionStatusDto,
  ) {
    return this.service.updateStatus(
      id,
      dto.status,
    );
  }
}