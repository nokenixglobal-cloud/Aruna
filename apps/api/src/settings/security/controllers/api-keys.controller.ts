//===========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\api-keys.controller.ts
//===========================================================================

import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiKeysService } from '../services/api-keys.service';
import {
  CreateApiKeyDto,
  RevokeApiKeyDto,
  ValidateApiKeyDto,
} from '../dto/api-keys.dto';

@Controller('pengaturan/security/api-keys')
export class ApiKeysController {
  constructor(private readonly service: ApiKeysService) {}

  @Post('create')
  async create(@Body() dto: CreateApiKeyDto) {
    return this.service.create(dto);
  }

  @Post('revoke')
  async revoke(@Body() dto: RevokeApiKeyDto) {
    return this.service.revoke(dto);
  }

  @Get('list')
  async list() {
    return this.service.list();
  }

  @Post('validate')
  async validate(@Body() dto: ValidateApiKeyDto) {
    return this.service.validate(dto);
  }
}
