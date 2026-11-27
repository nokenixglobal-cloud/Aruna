import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PayrollService } from './payroll.service';

type CompanyRequest = {
  user?: {
    company_id?: string | null;
    company?: { id?: string | null } | null;
    id?: string | null;
  };
};

@Controller('company-hrd/payroll')
@UseGuards(AuthGuard('jwt-user'))
export class PayrollController {
  constructor(private readonly service: PayrollService) {}

  private companyId(req: CompanyRequest) {
    const value = req.user?.company_id ?? req.user?.company?.id;
    if (!value) throw new BadRequestException('Company ID tidak valid.');
    return String(value);
  }

  @Get('preview')
  preview(@Req() req: CompanyRequest, @Query('period') period: string) {
    return this.service.preview(this.companyId(req), period);
  }

  @Post('draft')
  createDraft(@Req() req: CompanyRequest, @Body() body: { period?: string }) {
    return this.service.createDraft(
      this.companyId(req),
      String(req.user?.id ?? ''),
      body?.period,
    );
  }

  @Get('runs/:id')
  detail(
    @Req() req: CompanyRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.detail(this.companyId(req), id);
  }
}
