//======================================================
// apps\api\src\company\approval-config\approval-config.module.ts
//======================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { ApprovalConfig } from "./entities/approval-config.entity";
import { ApprovalConfigService } from "./approval-config.service";
import { ApprovalConfigController } from "./approval-config.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([ApprovalConfig])
  ],
  controllers: [
    ApprovalConfigController
  ],
  providers: [
    ApprovalConfigService
  ],
  exports: [
    ApprovalConfigService
  ],
})
export class ApprovalConfigModule {}