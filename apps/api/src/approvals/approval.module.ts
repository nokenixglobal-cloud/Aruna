//==========================================
// apps\api\src\approvals\approval.module.ts
//==========================================

import { Module } from '@nestjs/common';

import { ApprovalController } from './approval.controller';
import { ApprovalService } from './approval.service';

import { SetupDraftHandler } from './handlers/setup-draft.handler';
import { SetupDraftVerificationHandler } from './handlers/setup-draft-verification.handler';
import { TenantOnboardingHandler } from './handlers/tenant-onboarding.handler';

import { AuthContextGuard } from '../system/guards/auth-context.guard';

@Module({
  imports: [],

  controllers: [
    ApprovalController,
  ],

  providers: [
    ApprovalService,

    AuthContextGuard,

    // ==================================================
    // APPROVAL HANDLERS
    // ==================================================
    SetupDraftHandler,
    SetupDraftVerificationHandler,
    TenantOnboardingHandler,
  ],

  exports: [
    ApprovalService,
  ],
})
export class ApprovalModule {}
