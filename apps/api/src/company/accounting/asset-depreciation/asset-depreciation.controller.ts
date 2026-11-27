import { BadRequestException, Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompanyGuard } from '../../../system/guards/company.guard';
import { AssetDepreciationService } from './asset-depreciation.service';

@UseGuards(AuthGuard('jwt-user'), CompanyGuard)
@Controller('company/accounting/asset-depreciation')
export class AssetDepreciationController {
  constructor(private readonly service: AssetDepreciationService) {}

  @Get()
  getByPeriod(@Req() req: any, @Query('period') period?: string) {
    if (!period || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
      throw new BadRequestException('Periode harus berformat YYYY-MM.');
    }
    return this.service.getByPeriod(req.companyId, period);
  }
}
