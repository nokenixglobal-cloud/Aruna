//==============================================
// D:\aruna\apps\api\src\menu\menu.controller.ts
// ENTERPRISE FINAL VERSION (UUID SAFE)
//==============================================

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Controller('menus')
export class MenuController {
  constructor(private readonly service: MenuService) {}

  /* ======================================================
     SIDEBAR ENDPOINT (AUTO MODULE BY USER UNIT)
  ====================================================== */

@Get('sidebar')
async getSidebar(@Req() req: any) {

  const userUnits =
    req.user?.units?.length > 0
      ? req.user.units
      : req.user?.company?.units || [];

  const moduleList = userUnits.flatMap(u =>
    (u.bidang_usaha || []).map(b => b.kode)
  );

  const userId = req.user?.id;

  let userPermissions: string[] = [];

  if (userId) {
    const perms = await this.service.getUserPermissions(userId);
    userPermissions = perms.map(
      (p) => `${p.feature_key}.${p.action}`,
    );
  }

  // 🔥 ambil company type dari DB, bukan dari JWT
const companyId = req.user?.company_id;

const companyTypeKode =
  await this.service.getCompanyTypeByCompany(companyId);

const user = req.user;

  return this.service.getMenuTree(
    moduleList,
    userPermissions,
    companyTypeKode,
    user.role,
  );
}

  /* ======================================================
     BASIC CRUD
  ====================================================== */

  @Post()
  create(@Body() dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get("all")
  getAllMenus() {
    return this.service.getFullMenuTree();
  } 
  
  @Get(':id')
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMenuDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.remove(id);
  }
}