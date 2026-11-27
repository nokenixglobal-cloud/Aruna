//=======================================================================
// apps\api\src\company-hrd\employee-requests\employee-requests.module.ts
//=======================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { EmployeeRequest } from "./entities/employee-request.entity";
import { DatabaseModule } from "../../database/database.module";
import { EmployeeRequestsController } from "./employee-requests.controller";
import { EmployeeRequestsService } from "./employee-requests.service";
import { EmployeeRequestsRepository } from "./employee-requests.repository";

import { ApprovalEngineModule } from "../../core/approval-engine/approval-engine.module";

// TAMBAHAN
import { PermissionService } from "../../core/authz/permission.service";
import { PermissionGuard } from "../../core/authz/permission.guard";

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([
      EmployeeRequest,
    ]),

    ApprovalEngineModule,
  ],

  controllers: [
    EmployeeRequestsController,
  ],

  providers: [
    EmployeeRequestsService,
    EmployeeRequestsRepository,

    // AUTHORIZATION
    PermissionService,
    PermissionGuard,
  ],

  exports: [
    EmployeeRequestsService,
  ],
})
export class EmployeeRequestsModule {}
