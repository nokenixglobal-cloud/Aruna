//==================================================================================
// D:\aruna\apps\api\src\marketplace\products-settings\products-settings.service.ts
//==================================================================================

import { Injectable } from "@nestjs/common";

@Injectable()
export class ProductsSettingsService {
  private settings = {
    default_is_active: true,
    default_is_published: true,
    allow_unlimited_stock: true,
    default_min_stock: 0,
  };

  get() {
    return this.settings;
  }

  save(payload: any) {
    this.settings = { ...this.settings, ...payload };
    return this.settings;
  }
}
