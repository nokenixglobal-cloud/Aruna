//==============================================
// apps\api\src\system\onboarding\onboarding.ts
//==============================================

import { Module } from '@nestjs/common';
import { SetupAwalModule } from "./setup-awal/setup.awal.module";
import { TenantsModule } from "./create-tenants/tenants.module";
import { TenantIdentityModule } from './tenant-identity/tenant-identity.module';
import { TenantSellerModule } from './tenant-seller-core/tenant-seller.module';
import { UnitUsahaInitialModule } from "./unit-usaha-initial/unit.usaha.initial.module";

@Module({
  imports: [
    SetupAwalModule,
    TenantIdentityModule,
    TenantSellerModule,
    TenantsModule,
    UnitUsahaInitialModule,
  ],
  exports: [
    TenantIdentityModule,
    TenantsModule,
  ],
})
export class OnboardingModule {}
