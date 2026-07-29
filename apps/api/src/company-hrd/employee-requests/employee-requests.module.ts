//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\employee-requests.controller.ts
//=================================================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EmployeeRequest } from "./entities/employee-request.entity";
import { EmployeeRequestsController } from "./employee-requests.controller";
import { EmployeeRequestsService } from "./employee-requests.service";
import { EmployeeRequestsRepository } from "./employee-requests.repository";
import { ApprovalModule } from "../../approvals/approval.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([EmployeeRequest]), // 🔥 WAJIB
    ApprovalModule, // supaya bisa pakai approval global
  ],
  controllers: [EmployeeRequestsController],
  providers: [EmployeeRequestsService, EmployeeRequestsRepository],
  exports: [EmployeeRequestsService],
})
export class EmployeeRequestsModule {}