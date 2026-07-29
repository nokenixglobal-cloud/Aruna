//=============================================================================
// D:\aruna\apps\api\src\system\admin\tenant-seller\tenant-seller.controller.ts
//=============================================================================

import { Controller, Get, Query } from "@nestjs/common";
import { TenantSellerService } from "./tenant-seller.service";

@Controller("admin/tenant-seller")
export class TenantSellerController {
  constructor(private readonly service: TenantSellerService) {}

  @Get()
  async list(@Query() query: any) {
    return {
      data: await this.service.getTenantSellers(query),
    };
  }
}
