//=====================================================================
// apps\api\src\company\company-supplier\company-supplier.controller.ts
//=====================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
} from "@nestjs/common";

import {
  CompanySupplierService,
} from "./company-supplier.service";

import {
  CreateSupplierDto,
} from "./dto/create-supplier.dto";

import {
  UpdateSupplierDto,
} from "./dto/update-supplier.dto";

@Controller("companies/suppliers")
export class CompanySupplierController {

  constructor(
    private readonly service:
      CompanySupplierService,
  ) {}

  /* =========================================================
     FIND ALL - COMPANY
  ========================================================= */

  @Get()
  async findAll(
    @Req() req: any,
  ) {
    return this.service.findAll(
      req.user.company_id,
    );
  }

  /* =========================================================
     FIND ALL - TENANT
  ========================================================= */

  @Get("tenant")
  async findAllByTenant(
    @Req() req: any,
  ) {
    return this.service.findAllByTenant(
      req.user.tenant_id,
    );
  }

  /* =========================================================
     FIND ONE - COMPANY
  ========================================================= */

  @Get(":id")
  async findOne(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.findOne(
      req.user.company_id,
      id,
    );
  }

  /* =========================================================
     FIND ONE - TENANT
  ========================================================= */

  @Get("tenant/:id")
  async findOneByTenant(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.findOneByTenant(
      req.user.tenant_id,
      id,
    );
  }

  /* =========================================================
     CREATE - COMPANY
  ========================================================= */

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreateSupplierDto,
  ) {
    return this.service.create(
      req.user.company_id,
      dto,
    );
  }

  /* =========================================================
     CREATE - TENANT
  ========================================================= */

  @Post("tenant")
  async createByTenant(
    @Req() req: any,
    @Body() dto: CreateSupplierDto,
  ) {
    return this.service.createByTenant(
      req.user.tenant_id,
      dto,
    );
  }

  /* =========================================================
     UPDATE - COMPANY
  ========================================================= */

  @Put()
  async update(
    @Req() req: any,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.service.update(
      req.user.company_id,
      dto,
    );
  }

  /* =========================================================
     UPDATE - TENANT
  ========================================================= */

  @Put("tenant")
  async updateByTenant(
    @Req() req: any,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.service.updateByTenant(
      req.user.tenant_id,
      dto,
    );
  }

  /* =========================================================
     DELETE - COMPANY
  ========================================================= */

  @Delete(":id")
  async remove(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.remove(
      req.user.company_id,
      id,
    );
  }

  /* =========================================================
     DELETE - TENANT
  ========================================================= */

  @Delete("tenant/:id")
  async removeByTenant(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    return this.service.removeByTenant(
      req.user.tenant_id,
      id,
    );
  }
}

