import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WorkSchedulesService } from './work-schedules.service';

type CompanyRequest = {
  user?: {
    company_id?: string | null;
    company?: { id?: string | null } | null;
    id?: string | null;
  };
};

@Controller('company-hrd/work-schedules')
@UseGuards(AuthGuard('jwt-user'))
export class WorkSchedulesController {
  constructor(private readonly service: WorkSchedulesService) {}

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
  saveCompany(
    @Req() req: CompanyRequest,
    @Body() body: { schedule?: unknown },
  ) {
    return this.service.saveCompany(
      this.companyId(req),
      String(req.user?.id ?? ''),
      body?.schedule,
    );
  }

  @Put('units/:unitUuid')
  saveUnit(
    @Req() req: CompanyRequest,
    @Param('unitUuid', new ParseUUIDPipe()) unitUuid: string,
    @Body() body: unknown,
  ) {
    return this.service.saveUnit(
      this.companyId(req),
      String(req.user?.id ?? ''),
      unitUuid,
      body,
    );
  }
}
