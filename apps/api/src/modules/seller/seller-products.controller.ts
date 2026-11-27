//===================================================================
// apps\api\src\modules\seller\seller-products.controller.ts
//===================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { RequireTenantMenuRoute } from "../../core/authz/tenant-menu.decorator";

@RequireTenantMenuRoute('/dashboard/:contextUuid/products')
@Controller("seller/:tenantId/products")
@UseGuards(AuthGuard("jwt-user"))
export class SellerProductsController {
  @Get()
  async list(@Param("tenantId") tenantId: string) {
    // 👉 sementara: produk kosong
    return [];
  }

  @Post()
  async create(
    @Param("tenantId") tenantId: string,
    @Body() body: any,
  ) {
    // 👉 sementara: echo response
    return {
      id: "temp-id",
      tenant_id: tenantId,
      ...body,
    };
  }
}
