//=====================================================================
// D:\aruna\apps\api\src\settings\roles\controllers\roles.controller.ts
//=====================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { RolesService } from '../services/roles.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';

@Controller('pengaturan/roles')
@UseGuards(
  AuthGuard('jwt-user'),   // ⬅️ PAKAI JWT USER
)

export class RolesController {
  constructor(private readonly service: RolesService) {}

  @Get()
  list(@Req() req) {
    return this.service.list(req.user.tenant_id);
  }

  @Post()
  create(@Req() req, @Body() dto: CreateRoleDto) {
    return this.service.create(req.user.tenant_id, dto);
  }

  @Put(':id')
  update(
    @Req() req,
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.service.update(req.user.tenant_id, id, dto);
  }

  @Patch(':id/toggle')
  toggle(@Req() req, @Param('id') id: string) {
    return this.service.toggle(req.user.tenant_id, id);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.service.remove(req.user.tenant_id, id);
  }
}
