//========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\legal.controller.ts
//========================================================================

import { Controller, Get, Post, Body } from '@nestjs/common';
import { LegalService } from '../services/legal.service';
import { UpdateLegalPolicyDto, GetLegalPolicyDto } from '../dto/legal-policy.dto';

@Controller('pengaturan/security/legal')
export class LegalController {
  constructor(private readonly service: LegalService) {}

  @Get()
  async getLatest() {
    return this.service.getLatestPolicy();
  }

  @Post('version')
  async getByVersion(@Body() dto: GetLegalPolicyDto) {
    return this.service.getPolicyByVersion(dto);
  }

  @Post('update')
  async update(@Body() dto: UpdateLegalPolicyDto) {
    return this.service.updatePolicy(dto);
  }

  @Post('new-version')
  async create(@Body() dto: UpdateLegalPolicyDto) {
    return this.service.createNewVersion(dto);
  }
}
