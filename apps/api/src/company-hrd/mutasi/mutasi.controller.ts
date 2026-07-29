//============================================================== 
// D:\aruna\apps\api\src\company-hrd\mutasi\mutasi.controller.ts
//==============================================================

import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { MutasiService } from './mutasi.service';
import { CreateMutasiDto } from './dto/create-mutasi.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('company-hrd/mutasi')
export class MutasiController {
  constructor(private readonly service: MutasiService) {}

  private getCompanyId(req: any): string {
    const id = req.user?.company_id;
    if (!id) throw new BadRequestException('Company tidak valid');
    return id;
  }

  private getUserId(req: any): string {
    const id = req.user?.id;
    if (!id) throw new BadRequestException('User tidak valid');
    return id;
  }

  @Get()
  list(@Req() req: any) {
    return this.service.list(this.getCompanyId(req));
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateMutasiDto) {
    return this.service.create(
      this.getCompanyId(req),
      this.getUserId(req),
      dto,
    );
  }

	@Get(':id')
	detail(@Req() req: any, @Param('id') id: string) {
		return this.service.detail(this.getCompanyId(req), id);
	}  

  @Put(':id/approve')
  approve(@Req() req: any, @Param('id') id: string) {
    return this.service.approve(this.getCompanyId(req), id);
  }

  @Put(':id/reject')
  reject(@Req() req: any, @Param('id') id: string) {
    return this.service.reject(this.getCompanyId(req), id);
  }
}