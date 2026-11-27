//========================================================
// apps\api\src\system\create-tenants\tenants.module.ts
//========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantEntity } from './entities/tenants.entity';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { UserEntity } from '../../../app-users/bootstrap/entities/user.entity';
import { TenantOnboardingService } from './tenant-onboarding.service';
import { AdminTenantOnboardingController, TenantOnboardingController } from './tenant-onboarding.controller';
import { ApprovalModule } from '../../../approvals/approval.module';
import { RegionalAdminGuard } from '../../guards/regional-admin.guard';

@Module({
  imports: [TypeOrmModule.forFeature([TenantEntity, UserEntity]), ApprovalModule],
  providers: [TenantsService, TenantOnboardingService, RegionalAdminGuard],
  controllers: [TenantsController, TenantOnboardingController, AdminTenantOnboardingController],
})
export class TenantsModule {}
