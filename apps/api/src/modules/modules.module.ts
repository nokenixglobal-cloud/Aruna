//================================================
// apps\api\src\modules\modules.module.ts
//================================================

import { Module } from '@nestjs/common';

// EXISTING
import { InventoryModule } from './inventory/inventory.module';
import { AssembledProductsModule } from './assembled-products/assembled-products.module';
import { TenantSettingsModule } from './tenant-settings/tenant-settings.module';


// ➕ TAMBAHKAN
import { SellerModule } from "./seller/seller.module";

@Module({
  imports: [
    InventoryModule,
    TenantSettingsModule,
    SellerModule,
    AssembledProductsModule,
  ],
  exports: [
    // (opsional, tapi aman untuk scaling)
  ],
})
export class ModulesModule {}
