//========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\audit.controller.ts
//========================================================================

import { Controller, Post, Body, Get } from '@nestjs/common';
import { AuditService } from '../services/audit.service';
import { CreateAuditLogDto, FilterAuditLogDto } from '../dto/audit-log.dto';

@Controller('pengaturan/security/audit')
export class AuditController {
  constructor(private readonly service: AuditService) {}

  // Create Log
  @Post('create')
  async create(@Body() dto: CreateAuditLogDto) {
    return this.service.createLog(dto);
  }

  // Filter Logs
  @Post('filter')
  async filter(@Body() dto: FilterAuditLogDto) {
    return this.service.filterLogs(dto);
  }

  // Export Logs
  @Post('export')
  async export(@Body() dto: FilterAuditLogDto) {
    const logs = await this.service.exportLogs(dto);

    return {
      filename: `audit-log-export-${Date.now()}.json`,
      rows: logs,
    };
  }
}
