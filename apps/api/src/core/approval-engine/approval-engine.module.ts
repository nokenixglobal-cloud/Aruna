// ===========================================================
// apps/api/src/core/approval-engine/approval-engine.module.ts
// ===========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApprovalEngineService } from "./approval-engine.service";
import { ApprovalEngineController } from "./approval-engine.controller";
import { ApprovalRequest } from "./entities/approval-request.entity";
import { ApprovalRequestStep } from "./entities/approval-request-step.entity";
import { AuthContextGuard } from "../../system/guards/auth-context.guard";
import { BudgetApprovalHandler } from "./handlers/budget-approval.handler";
import { JabatanApprovalHandler } from "./handlers/jabatan-approval.handler";
import { StrukturApprovalHandler } from "./handlers/struktur-approval.handler";
import { ManpowerApprovalHandler } from "./handlers/manpower-approval.handler";
import { FundRequestApprovalHandler } from "./handlers/fund-request-approval.handler";
import { ExpenseApprovalHandler } from "./handlers/expense-approval.handler";
import { EmployeeRequestApprovalHandler } from "./handlers/employee-request-approval.handler";
import { TeamAccessApprovalHandler } from "./handlers/team-access-approval.handler";
import { AssetMaintenanceApprovalHandler } from "./handlers/asset-maintenance-approval.handler";
import { CompanyMutasiApprovalHandler } from "./handlers/company-mutasi-approval.handler";
import { AnggotaMutasiApprovalHandler } from "./handlers/anggota-mutasi-approval.handler";
import { PasswordLinkService } from "../../system/auth/auth-user/password-link.service";
import { ApprovalHandlerRegistry } from "./approval-handler.registry";
import { APPROVAL_BUSINESS_HANDLERS } from "./handlers/approval-business-handler";


// ======================================================================
// MODULE
// ======================================================================

@Module({

  // ====================================================================
  // IMPORTS
  // ====================================================================

  imports: [

    TypeOrmModule.forFeature([
      ApprovalRequest,
      ApprovalRequestStep,
    ]),

  ],


  // ====================================================================
  // CONTROLLERS
  // ====================================================================

  controllers: [
    ApprovalEngineController,
  ],


  // ====================================================================
  // PROVIDERS
  // ====================================================================

  providers: [
    ApprovalEngineService,
    BudgetApprovalHandler,
    JabatanApprovalHandler,
    StrukturApprovalHandler,
    ManpowerApprovalHandler,
    FundRequestApprovalHandler,
    ExpenseApprovalHandler,
    EmployeeRequestApprovalHandler,
    TeamAccessApprovalHandler,
    AssetMaintenanceApprovalHandler,
    CompanyMutasiApprovalHandler,
    AnggotaMutasiApprovalHandler,
    PasswordLinkService,
    ApprovalHandlerRegistry,
    {
      provide: APPROVAL_BUSINESS_HANDLERS,
      useFactory: (
        budget: BudgetApprovalHandler,
        jabatan: JabatanApprovalHandler,
        manpower: ManpowerApprovalHandler,
        struktur: StrukturApprovalHandler,
        fundRequest: FundRequestApprovalHandler,
        expense: ExpenseApprovalHandler,
        employeeRequest: EmployeeRequestApprovalHandler,
        teamAccess: TeamAccessApprovalHandler,
        assetMaintenance: AssetMaintenanceApprovalHandler,
        companyMutasi: CompanyMutasiApprovalHandler,
        anggotaMutasi: AnggotaMutasiApprovalHandler,
      ) => [budget, jabatan, manpower, struktur, fundRequest, expense, employeeRequest, teamAccess, assetMaintenance, companyMutasi, anggotaMutasi],
      inject: [
        BudgetApprovalHandler,
        JabatanApprovalHandler,
        ManpowerApprovalHandler,
        StrukturApprovalHandler,
        FundRequestApprovalHandler,
        ExpenseApprovalHandler,
        EmployeeRequestApprovalHandler,
        TeamAccessApprovalHandler,
        AssetMaintenanceApprovalHandler,
        CompanyMutasiApprovalHandler,
        AnggotaMutasiApprovalHandler,
      ],
    },
    AuthContextGuard,
  ],


  // ====================================================================
  // EXPORTS
  // ====================================================================

  exports: [
    ApprovalEngineService,
    TypeOrmModule,
  ],

})

export class ApprovalEngineModule {}
