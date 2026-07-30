//=====================================================
// apps\api\src\system\system-approval\system-approval.module.ts
//=====================================================

import { Module } from '@nestjs/common';
import { SystemApprovalController } from './system-approval.controller';
import { SystemApprovalService } from './system-approval.service';

@Module({
  controllers: [SystemApprovalController],
  providers: [SystemApprovalService],
})
export class SystemApprovalModule {}
