
//=========================================================================
// D:\aruna\apps\api\src\settings\security\controllers\access.controller.ts
//=========================================================================

import { Controller, Get, Post, Body } from '@nestjs/common';
import { AccessService } from '../services/access.service';
import { CreatePermissionDto, AssignPermissionDto, UnassignPermissionDto, GetRolePermissionsDto } from '../dto/access.dto';

@Controller('pengaturan/security/access')
export class AccessController {
  constructor(private readonly service: AccessService) {}

  @Get('permissions')
  async getAllPermissions() {
    return this.service.getAllPermissions();
  }

  @Post('permission/create')
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.service.createPermission(dto);
  }

  @Post('assign')
  async assign(@Body() dto: AssignPermissionDto) {
    return this.service.assignPermission(dto);
  }

  @Post('unassign')
  async unassign(@Body() dto: UnassignPermissionDto) {
    return this.service.unassignPermission(dto);
  }

  @Post('role')
  async getRolePermissions(@Body() dto: GetRolePermissionsDto) {
    return this.service.getRolePermissions(dto);
  }

  @Get('matrix')
  async matrix() {
    return this.service.getPermissionMatrix();
  }
}
