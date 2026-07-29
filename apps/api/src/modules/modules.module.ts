//================================================
// D:\aruna\apps\api\src\modules\modules.module.ts
//================================================

import { Module } from '@nestjs/common';

// EXISTING
import { InventoryModule } from './inventory/inventory.module';
import { AssembledProductsModule } from './assembled-products/assembled-products.module';
import { ProductsModule } from './products/products.module';
import { TenantSettingsModule } from './tenant-settings/tenant-settings.module';
import { ProductionModule } from "./production/production.module";

// ➕ TAMBAHKAN
import { SellerModule } from "./seller/seller.module";

@Module({
  imports: [
    InventoryModule,
    ProductsModule,
    TenantSettingsModule,
    SellerModule,
    AssembledProductsModule,
    ProductionModule,
  ],
  exports: [
    // (opsional, tapi aman untuk scaling)
  ],
})
export class ModulesModule {}
