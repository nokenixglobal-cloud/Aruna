//======================================================================
// D:\aruna\apps\api\src\modules\production\population\population.controller.ts
//======================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { PopulationService } from './population.service';

import { CreatePopulationDto } from './dto/create-population.dto';
import { UpdatePopulationDto } from './dto/update-population.dto';
import { PopulationQueryDto } from './dto/population-query.dto';
import { CreateMovementDto } from './dto/create-movement.dto';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { CreateCostDto } from './dto/create-cost.dto';
import { CreateHarvestDto } from './dto/create-harvest.dto';

@Controller(
  'units/:unitId/population',
)
export class PopulationController {
  constructor(
    private readonly service: PopulationService,
  ) {}

  //=====================================================
  // LIST
  // GET /units/:unitId/population
  //=====================================================
  @Get()
  findAll(
    @Param('unitId')
    unitId: string,

    @Query()
    query: PopulationQueryDto,
  ) {
    return this.service.findAll(
      unitId,
      query,
    );
  }

  //=====================================================
  // DETAIL
  // GET /units/:unitId/population/:id
  //=====================================================
  @Get(':id')
  findOne(
    @Param('id')
    id: string,
  ) {
    return this.service.findOne(id);
  }

  //=====================================================
  // CREATE
  // POST /units/:unitId/population
  //=====================================================
  @Post()
  create(
    @Param('unitId')
    unitId: string,

    @Body()
    dto: CreatePopulationDto,
  ) {
    dto.unit_uuid = unitId;

    return this.service.create(dto);
  }

  //=====================================================
  // UPDATE
  // PATCH /units/:unitId/population/:id
  //=====================================================
  @Patch(':id')
  update(
    @Param('id')
    id: string,

    @Body()
    dto: UpdatePopulationDto,
  ) {
    return this.service.update(
      id,
      dto,
    );
  }

  //=====================================================
  // DELETE
  // DELETE /units/:unitId/population/:id
  //=====================================================
  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {
    return this.service.remove(id);
  }

  //=====================================================
  // MOVEMENT
  // POST /units/:unitId/population/movement
  //=====================================================
  @Post('movement')
  movement(
    @Param('unitId')
    unitId: string,

    @Body()
    dto: CreateMovementDto,
  ) {
    dto.unit_uuid = unitId;

    return this.service.createMovement(
      dto,
    );
  }

  //=====================================================
  // DAILY LOG
  // POST /units/:unitId/population/daily-log
  //=====================================================
  @Post('daily-log')
  dailyLog(
    @Param('unitId')
    unitId: string,

    @Body()
    dto: CreateDailyLogDto,
  ) {
    dto.unit_uuid = unitId;

    return this.service.createDailyLog(
      dto,
    );
  }

  //=====================================================
  // COST
  // POST /units/:unitId/population/cost
  //=====================================================
  @Post('cost')
  cost(
    @Param('unitId')
    unitId: string,

    @Body()
    dto: CreateCostDto,
  ) {
    dto.unit_uuid = unitId;

    return this.service.createCost(
      dto,
    );
  }

  //=====================================================
  // HARVEST
  // POST /units/:unitId/population/harvest
  //=====================================================
  @Post('harvest')
  harvest(
    @Param('unitId')
    unitId: string,

    @Body()
    dto: CreateHarvestDto,
  ) {
    dto.unit_uuid = unitId;

    return this.service.createHarvest(
      dto,
    );
  }
}