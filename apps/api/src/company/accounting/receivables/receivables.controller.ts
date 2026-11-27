import {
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
import { CompanyGuard } from '../../../system/guards/company.guard';
import { ReceivablesService } from './receivables.service';

@UseGuards(AuthGuard('jwt-user'), CompanyGuard)
@Controller('company/accounting/receivables')
export class ReceivablesController {
  constructor(private readonly service: ReceivablesService) {}

  @Get()
  findAll(@Req() req: any, @Query('status') status?: string) {
    return this.service.findAll(req.companyId, status);
  }

  @Get(':id/payments')
  getManualPaymentHistory(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getManualPaymentHistory(req.companyId, id);
  }

  @Post('manual')
  createManual(@Req() req: any, @Body() body: Record<string, unknown>) {
    return this.service.createManual(req.companyId, req.user?.id, body);
  }

  @Post(':id/payments')
  recordManualPayment(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.service.recordManualPayment(req.companyId, req.user?.id, id, body);
  }
}
