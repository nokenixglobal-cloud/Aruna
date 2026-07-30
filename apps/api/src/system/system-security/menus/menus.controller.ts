//==============================================================
// apps\api\src\system\system-security\menus\menus.controller.ts
//==============================================================

import { Controller, Get, Post, Delete, Param, Body } from "@nestjs/common";
import { MenusService } from "./menus.service";
import { CreateMenuDto } from "./dto/create-menu.dto";
import { Patch } from "@nestjs/common";

@Controller("admin/system-security/menus")
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    return this.service.create(dto);
  }

	/* 🔥 TAMBAH DI SINI */
	@Patch(":id")
	update(
		@Param("id") id: string,
		@Body() body: any
	) {
		return this.service.update(id, body);
	}
  
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}