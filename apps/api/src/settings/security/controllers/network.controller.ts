//==========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\network.controller.ts
//==========================================================================

import { Controller, Post, Body, Get } from '@nestjs/common';
import { NetworkService } from '../services/network.service';
import { CreateIPDto, DeleteIPDto, CheckIPDto } from '../dto/network.dto';

@Controller('pengaturan/security/network')
export class NetworkController {
  constructor(private readonly service: NetworkService) {}

  // ---------------- WHITELIST ----------------

  @Post('whitelist/add')
  async addWhitelist(@Body() dto: CreateIPDto) {
    return this.service.addWhitelist(dto);
  }

  @Get('whitelist')
  async getWhitelist() {
    return this.service.getWhitelist();
  }

  @Post('whitelist/delete')
  async deleteWhitelist(@Body() dto: DeleteIPDto) {
    return this.service.deleteWhitelist(dto);
  }

  // ---------------- BLACKLIST ----------------

  @Post('blacklist/add')
  async addBlacklist(@Body() dto: CreateIPDto) {
    return this.service.addBlacklist(dto);
  }

  @Get('blacklist')
  async getBlacklist() {
    return this.service.getBlacklist();
  }

  @Post('blacklist/delete')
  async deleteBlacklist(@Body() dto: DeleteIPDto) {
    return this.service.deleteBlacklist(dto);
  }

  // ---------------- CHECK IP ----------------

  @Post('check')
  async check(@Body() dto: CheckIPDto) {
    return this.service.checkIP(dto);
  }
}
