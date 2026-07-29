//==============================================
// D:\aruna\apps\api\src\tenant\tenant.module.ts
//==============================================

import { Module } from '@nestjs/common';
import { TenantIdentityModule } from './tenant-identity/tenant-identity.module';

@Module({
  imports: [
    TenantIdentityModule,
  ],
  exports: [
    TenantIdentityModule,
  ],
})
export class TenantModule {}
