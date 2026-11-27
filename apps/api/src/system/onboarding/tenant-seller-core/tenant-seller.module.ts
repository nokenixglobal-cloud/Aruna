//==========================================================================
// apps\api\src\system\onboarding\tenant-seller-core\tenant-seller.module.ts
//==========================================================================

import { Module } from "@nestjs/common";

import { TenantSellerController } from "./tenant-seller.controller";
import { TenantSellerService } from "./tenant-seller.service";
import { AdminModule } from "../../admin/admin.module";

@Module({
  imports: [AdminModule],
  controllers: [
    TenantSellerController,
  ],

  providers: [
    TenantSellerService,
  ],

  exports: [
    TenantSellerService,
  ],
})
export class TenantSellerModule {}
