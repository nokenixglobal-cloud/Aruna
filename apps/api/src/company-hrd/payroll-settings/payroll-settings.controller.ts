import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PayrollSettingsService } from './payroll-settings.service';

type CompanyRequest = {
  user?: {
    company_id?: string | null;
    company?: { id?: string | null } | null;
    id?: string | null;
  };
};

@Controller('company-hrd/payroll-settings')
@UseGuards(AuthGuard('jwt-user'))
export class PayrollSettingsController {
  constructor(private readonly service: PayrollSettingsService) {}

  private companyId(req: CompanyRequest) {
    const value = req.user?.company_id ?? req.user?.company?.id;
    if (!value) throw new BadRequestException('Company ID tidak valid.');
    return String(value);
  }

  @Get()
  list(@Req() req: CompanyRequest) {
    return this.service.list(this.companyId(req));
  }

  @Put('company')
  saveCompany(@Req() req: CompanyRequest, @Body() body: unknown) {
    return this.service.saveCompany(
      this.companyId(req),
      String(req.user?.id ?? ''),
      body,
    );
  }
}
