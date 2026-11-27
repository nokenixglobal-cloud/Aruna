import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompanyGuard } from '../../../system/guards/company.guard';
import { TaxObligationsService } from './tax-obligations.service';

@UseGuards(AuthGuard('jwt-user'), CompanyGuard)
@Controller('company/accounting/tax-obligations')
export class TaxObligationsController {
  constructor(private readonly service: TaxObligationsService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.companyId);
  }

  @Get('operational-sales')
  findOperationalSalesTax(@Req() req: any) {
    return this.service.findOperationalSalesTax(req.companyId);
  }

  @Get(':id/payments')
  paymentHistory(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.paymentHistory(req.companyId, id);
  }

  @Post()
  create(@Req() req: any, @Body() body: Record<string, unknown>) {
    return this.service.create(req.companyId, req.user?.id, body);
  }

  @Post(':id/payments')
  recordPayment(@Req() req: any, @Param('id', ParseUUIDPipe) id: string, @Body() body: Record<string, unknown>) {
    return this.service.recordPayment(req.companyId, req.user?.id, id, body);
  }
}
