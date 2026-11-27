//=====================================
// apps\api\src\system\system.module.ts
//=====================================

import { Module } from "@nestjs/common";

import { AdminModule } from "./admin/admin.module";

import { AuthModule } from "./auth/auth.module";
import { BillingModule } from "./billing/billing.module";
import { OnboardingModule } from "./onboarding/onboarding.module";
import { SystemCompanyModule } from "./system-company/system-company.module";
import { TransactionModule } from "./transactions/transaction.module";
import { ApprovalConfigModule } from "./approval-config/approval-config.module";

import { SystemSupportersModule } from "./supporters/system-supporters.module";
import { SystemSponsorsModule } from "./sponsors/system-sponsors.module";
import { MarketplaceHeaderAnnouncementsModule } from "./marketplace/header-announcements/marketplace-header-announcements.module";
import { MarketplaceHeroBannersModule } from "./marketplace/hero-banners/marketplace-hero-banners.module";


@Module({

  imports: [
    AdminModule,

    AuthModule,
    BillingModule,
    OnboardingModule,
    TransactionModule,
    SystemCompanyModule,
    ApprovalConfigModule,
    SystemSupportersModule,
    SystemSponsorsModule,
    MarketplaceHeaderAnnouncementsModule,
    MarketplaceHeroBannersModule,
    
  ],

  exports: [
    AuthModule,
    AdminModule,
    TransactionModule,
  ],

})

export class SystemModule {}
