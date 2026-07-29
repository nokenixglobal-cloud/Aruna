//=====================================================================================
// D:\aruna\apps\api\src\modules\pengaturan\database\controllers\database.controller.ts
//=====================================================================================

import { Controller, Get, Post, Body } from '@nestjs/common';
import { DatabaseService } from '../services/database.service';
import { UpdateBackupSettingsDto, DeleteBackupDto } from '../dto/database.dto';

@Controller('pengaturan/database')
export class DatabaseController {
  constructor(private readonly service: DatabaseService) {}

  @Get('settings')
  async getSettings() {
    return this.service.getSettings();
  }

  @Post('settings/update')
  async update(@Body() dto: UpdateBackupSettingsDto) {
    return this.service.updateSettings(dto);
  }

  @Post('backup/create')
  async createBackup(@Body() body: { user_id: string }) {
    return this.service.createBackup(body.user_id);
  }

  @Get('backup/list')
  async listBackup() {
    return this.service.listBackup();
  }

  @Post('backup/delete')
  async deleteBackup(@Body() dto: DeleteBackupDto) {
    return this.service.deleteBackup(dto);
  }
}
