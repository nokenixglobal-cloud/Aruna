//====================================================================================
// D:\aruna\apps\api\src\marketplace\products-settings\products-settings.controller.ts
//====================================================================================

import { Controller, Get, Post, Body } from "@nestjs/common";
import { ProductsSettingsService } from "./products-settings.service";

@Controller("marketplace/products-settings")
export class ProductsSettingsController {
  constructor(private readonly service: ProductsSettingsService) {}

  @Get()
  get() {
    return this.service.get();
  }

  @Post()
  save(@Body() body: any) {
    return this.service.save(body);
  }
}
