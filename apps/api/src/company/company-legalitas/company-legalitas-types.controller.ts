//======================================================================================
// D:\aruna\apps\api\src\company\company-legalitas\company-legalitas-types.controller.ts
//======================================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { CompanyGuard } from '../company.guard';

import { CompanyLegalitasTypesService } from './company-legalitas-types.service';
import { CreateCompanyLegalitasTypeDto } from './dto/create-company-legalitas-type.dto';
import { UpdateCompanyLegalitasTypeDto } from './dto/update-company-legalitas-type.dto';

@UseGuards(AuthGuard('jwt-user'), CompanyGuard)
@Controller('company/legalitas-types')
export class CompanyLegalitasTypesController {
  constructor(private readonly service: CompanyLegalitasTypesService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateCompanyLegalitasTypeDto) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException('Company tidak terdeteksi');
    }

    return this.service.create(dto, companyId);
  }

  @Get()
  findAll(@Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException('Company tidak terdeteksi');
    }

    return this.service.findAll(companyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException('Company tidak terdeteksi');
    }

    return this.service.findOne(id, companyId);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: UpdateCompanyLegalitasTypeDto,
  ) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException('Company tidak terdeteksi');
    }

    return this.service.update(id, companyId, dto);
  }

  // pakai POST biar konsisten sama pattern kamu
  @Post(':id/delete')
  remove(@Param('id') id: string, @Req() req: any) {
    const companyId = req.companyId;

    if (!companyId) {
      throw new BadRequestException('Company tidak terdeteksi');
    }

    return this.service.remove(id, companyId);
  }
}