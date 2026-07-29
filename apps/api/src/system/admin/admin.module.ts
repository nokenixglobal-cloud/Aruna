//===================================================
// D:\aruna\apps\api\src\system\admin\admin.module.ts
//===================================================

import { Module } from '@nestjs/common';

import { AdminCoreController } from './core/admin.core.controller';
import { AdminCoreService } from './core/admin.core.service';

import { UserManagementController } from './users-management/user.management.controller';
import { UserManagementService } from './users-management/user.management.service';

// ✅ TENANT SELLER
import { TenantSellerController } from './tenant-seller/tenant-seller.controller';
import { TenantSellerService } from './tenant-seller/tenant-seller.service';

import { TransactionModule } from '../transactions/transaction.module';
import { AdminGuard } from './admin.guard';

@Module({
  imports: [
    TransactionModule, // ⬅️ hanya di imports
  ],

  controllers: [
    AdminCoreController,
    UserManagementController,
    TenantSellerController, // ✅ ditambahkan
  ],

  providers: [
    AdminCoreService,
    UserManagementService,
    TenantSellerService, // ✅ ditambahkan
    AdminGuard,
  ],

  exports: [
    AdminCoreService,
    UserManagementService,
    TenantSellerService, // ✅ optional tapi aman
    AdminGuard,
  ],
})
export class AdminModule {}
