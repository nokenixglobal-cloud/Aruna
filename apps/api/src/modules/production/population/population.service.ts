//======================================================================
// D:\aruna\apps\api\src\modules\production\population\population.service.ts
//======================================================================

import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { PopulationBatch } from './entities/population-batch.entity';
import { PopulationMovement } from './entities/population-movement.entity';
import { PopulationDailyLog } from './entities/population-daily-log.entity';
import { PopulationCost } from './entities/population-cost.entity';
import { PopulationHarvest } from './entities/population-harvest.entity';

import { PopulationRepository } from './repositories/population.repository';

import { CreatePopulationDto } from './dto/create-population.dto';
import { UpdatePopulationDto } from './dto/update-population.dto';
import { CreateMovementDto } from './dto/create-movement.dto';
import { CreateDailyLogDto } from './dto/create-daily-log.dto';
import { CreateCostDto } from './dto/create-cost.dto';
import { CreateHarvestDto } from './dto/create-harvest.dto';

@Injectable()
export class PopulationService {
  constructor(
    private readonly repo: PopulationRepository,

    @InjectRepository(PopulationBatch)
    private readonly batchRepo: Repository<PopulationBatch>,

    @InjectRepository(PopulationMovement)
    private readonly movementRepo: Repository<PopulationMovement>,

    @InjectRepository(PopulationDailyLog)
    private readonly dailyRepo: Repository<PopulationDailyLog>,

    @InjectRepository(PopulationCost)
    private readonly costRepo: Repository<PopulationCost>,

    @InjectRepository(PopulationHarvest)
    private readonly harvestRepo: Repository<PopulationHarvest>,
  ) {}

  //=====================================================
  // LIST
  //=====================================================
  async findAll(
    unitId: string,
    query?: any,
  ) {
    const data =
      await this.repo.findAll(
        unitId,
        query,
      );

    return {
      success: true,
      data,
    };
  }

  //=====================================================
  // DETAIL
  //=====================================================
  async findOne(id: string) {
    const data =
      await this.repo.findOne(id);

    if (!data) {
      throw new NotFoundException(
        'Batch populasi tidak ditemukan',
      );
    }

    return {
      success: true,
      data,
    };
  }

  //=====================================================
  // CREATE
  //=====================================================
  async create(
    dto: CreatePopulationDto,
  ) {
    const row =
      this.batchRepo.create({
        ...dto,
        current_qty: dto.start_qty,
        gallery: dto.gallery || [],
      });

    const data =
      await this.batchRepo.save(row);

    return {
      success: true,
      message:
        'Batch populasi berhasil dibuat',
      data,
    };
  }

  //=====================================================
  // UPDATE
  //=====================================================
  async update(
    id: string,
    dto: UpdatePopulationDto,
  ) {
    await this.ensureExists(id);

    await this.batchRepo.update(
      id,
      dto,
    );

    return this.findOne(id);
  }

  //=====================================================
  // DELETE
  //=====================================================
  async remove(id: string) {
    await this.ensureExists(id);

    await this.batchRepo.softDelete(
      id,
    );

    return {
      success: true,
      message:
        'Batch populasi dihapus',
    };
  }

  //=====================================================
  // MOVEMENT
  //=====================================================
  async createMovement(
    dto: CreateMovementDto,
  ) {
    const row =
      this.movementRepo.create(dto);

    const data =
      await this.movementRepo.save(
        row,
      );

    return {
      success: true,
      message:
        'Mutasi populasi tersimpan',
      data,
    };
  }

  //=====================================================
  // DAILY LOG
  //=====================================================
  async createDailyLog(
    dto: CreateDailyLogDto,
  ) {
    const row =
      this.dailyRepo.create(dto);

    const data =
      await this.dailyRepo.save(
        row,
      );

    return {
      success: true,
      message:
        'Log harian tersimpan',
      data,
    };
  }

  //=====================================================
  // COST
  //=====================================================
  async createCost(
    dto: CreateCostDto,
  ) {
    const row =
      this.costRepo.create(dto);

    const data =
      await this.costRepo.save(
        row,
      );

    return {
      success: true,
      message:
        'Biaya batch tersimpan',
      data,
    };
  }

  //=====================================================
  // HARVEST
  //=====================================================
  async createHarvest(
    dto: CreateHarvestDto,
  ) {
    const row =
      this.harvestRepo.create(dto);

    const data =
      await this.harvestRepo.save(
        row,
      );

    return {
      success: true,
      message:
        'Panen tersimpan',
      data,
    };
  }

  //=====================================================
  // PRIVATE
  //=====================================================
  private async ensureExists(
    id: string,
  ) {
    const data =
      await this.batchRepo.findOne({
        where: { id },
      });

    if (!data) {
      throw new NotFoundException(
        'Batch populasi tidak ditemukan',
      );
    }
  }
}