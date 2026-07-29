//===========================================================================
// D:\aruna\apps\api\src\system\system-accounts\system-accounts.controller.ts
//===========================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Patch,
} from "@nestjs/common";
import { SystemAccountsService } from "./system-accounts.service";
import { AdminGuard } from "../admin/admin.guard";

@Controller("system/settings/system-accounts")
export class SystemAccountsController {
  constructor(private readonly service: SystemAccountsService) {}

  @Get()
  async findAll() {
    return this.service.findAll();
  }

  @Post()
  async create(@Body() body: any) {
    return this.service.create(body);
  }

  @Put(":id")
  async update(@Param("id") id: string, @Body() body: any) {
    return this.service.update(id, body);
  }

  @Delete(":id")
  async remove(@Param("id") id: string) {
    return this.service.remove(id);
  }

  @Patch(":id/toggle")
  async toggle(@Param("id") id: string) {
    return this.service.toggleStatus(id);
  }
}
