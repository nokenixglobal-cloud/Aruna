//=================================
// apps\api\src\core\core.module.ts
//=================================

import { Module } from '@nestjs/common';

// CORE MODULES
import { RolesModule } from './roles/roles.module';
import { RoleScopesModule } from './role-scopes/role-scopes.module';
import { MenuCompanyTypeModule } from './menu-company-type/menu-company-type.module';
import { MenuBidangUsahaModule } from './menu-bidang-usaha/menu-bidang-usaha.module';
import { MenuSystemModule } from './menu-system/menu-system.module';
import { MenuTenantModule } from './menu-tenant/menu-tenant.module';
import { LevelMenusModule } from './level-menus/level-menus.module';
import { MenuModule } from './base-menus/menu.module';
import { OnboardingStepModule } from './onboarding-step/onboarding-step.module';
import { CompanyAddonModule } from './company-addon-module/company-addon.module';
import { CompanyRoleModule } from './company-roles/company-role.module';
import { PermissionsModule } from "./permissions/permissions.module";
import { RolePermissionsModule } from "./role-permissions/role-permissions.module";
import { UserModule } from "./users/user.module";
import { UserPreferencesModule } from "./user-preferences/user-preferences.module";
import { ApprovalEngineModule } from "./approval-engine/approval-engine.module";

@Module({
  imports: [
    RolesModule,
    RoleScopesModule,
    MenuCompanyTypeModule,
    MenuBidangUsahaModule,
    MenuSystemModule,
    MenuTenantModule,
    LevelMenusModule,
    MenuModule,
    OnboardingStepModule,
    CompanyRoleModule,
    CompanyAddonModule,
    PermissionsModule,
    RolePermissionsModule,
    UserModule,		    
    UserPreferencesModule,
    ApprovalEngineModule,
  ],
  exports: [
    // (opsional, untuk kebutuhan scaling)
  ],
})
export class CoreModule {}

