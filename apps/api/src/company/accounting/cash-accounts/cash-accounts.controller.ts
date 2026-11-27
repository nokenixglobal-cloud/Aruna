//======================================================================
// apps/api/src/company/accounting/cash-accounts/cash-accounts.controller.ts
//======================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Req,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";

import { AuthContextGuard } from "../../../system/guards/auth-context.guard";
import { CompanyGuard } from "../../../system/guards/company.guard";
import { CashAccountsService } from "./cash-accounts.service";
import { CreateCashAccountDto } from "./dto/create-cash-account.dto";
import { UpdateCashAccountDto } from "./dto/update-cash-account.dto";


@UseGuards(
  AuthContextGuard,
  CompanyGuard,
)

@Controller(
  "company/accounting/cash-accounts",
)
export class CashAccountsController {

  constructor(
    private readonly service:
      CashAccountsService,
  ) {}


  /* =====================================================
     HELPERS
  ===================================================== */

  private isSystemAdmin(
    req: any,
  ): boolean {
    return (
      req.user?.scope === "system" &&
      req.user?.type === "admin"
    );
  }


  /* =====================================================
     LIST
  ===================================================== */

  @Get()
  findAll(
    @Req()
    req: any,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.findSystemAccounts();
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.findAllByTenant(
        req.tenantId,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.findAll(
      req.companyId,
    );
  }

    /* =====================================================
      BANK ACCOUNTS FOR TRANSFER PAYMENT
      UNIT / TENANT
    ===================================================== */

    @Get("bank-accounts")
    getBankAccounts(
      @Req()
      req: any,
    ) {

      /* ===================================================
        TENANT
      =================================================== */

      if (
        req.tenantId
      ) {
        return this.service.findBankAccountsByTenant(
          req.tenantId,
        );
      }


      /* ===================================================
        UNIT
      =================================================== */

      const unitUuid =
        req.unitUuid ??
        req.user?.unitUuid ??
        req.user?.unit_uuid;

      if (
        !unitUuid
      ) {
        return [];
      }

      return this.service.findBankAccountsByUnit(
        unitUuid,
      );
    }

  /* =====================================================
    CASH ACCOUNTS FOR CASH PAYMENT
  ===================================================== */

  @Get("cash-accounts")
  getCashAccounts(
    @Req()
    req: any,
  ) {
    /* ===================================================
      TENANT
    =================================================== */

    if (req.tenantId) {
      return this.service.findCashAccountsByTenant(
        req.tenantId,
      );
    }

    /* ===================================================
      UNIT
    =================================================== */

    const unitUuid =
      req.unitUuid ??
      req.user?.unitUuid ??
      req.user?.unit_uuid;

    if (!unitUuid) {
      return [];
    }

    return this.service.findCashAccountsByUnit(
      unitUuid,
    );
  }

  /* =====================================================
     PAYMENT CHANNELS
     Khusus CASH ACCOUNT BANK
  ===================================================== */

  @Get(":id/payment-channels")
  getPaymentChannels(
    @Param("id")
    id: string,
  ) {
    return this.service.findPaymentChannels(
      id,
    );
  }


    /* =====================================================
      SAVE PAYMENT CHANNELS
      Khusus CASH ACCOUNT BANK
    ===================================================== */

    @Put(":id/payment-channels")
    savePaymentChannels(
      @Param("id")
      id: string,

      @Req()
      req: any,

      @Body()
      body: {
        paymentChannels: string[];
      },
    ) {
      return this.service.savePaymentChannels(
        id,
        body.paymentChannels ?? [],
        req.companyId ?? null,
        req.unitUuid ??
          req.user?.unitUuid ??
          req.user?.unit_uuid ??
          null,
        req.tenantId ?? null,
      );
    }

  /* =====================================================
     DETAIL
  ===================================================== */

  @Get(":id")
  findOne(
    @Param("id")
    id: string,

    @Req()
    req: any,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.findOneBySystem(
        id,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.findOneByTenant(
        id,
        req.tenantId,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.findOne(
      id,
      req.companyId,
    );
  }


  /* =====================================================
     CREATE
  ===================================================== */

  @Post()
  create(
    @Req()
    req: any,

    @Body()
    dto: CreateCashAccountDto,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.createBySystem(
        dto,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.createByTenant(
        req.tenantId,
        dto,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.create(
      req.companyId,
      dto,
    );
  }


  /* =====================================================
     UPDATE
  ===================================================== */

  @Put(":id")
  update(
    @Param("id")
    id: string,

    @Req()
    req: any,

    @Body()
    dto: UpdateCashAccountDto,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.updateBySystem(
        id,
        dto,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.updateByTenant(
        id,
        req.tenantId,
        dto,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.update(
      id,
      req.companyId,
      dto,
    );
  }


  /* =====================================================
     DELETE
  ===================================================== */

  @Delete(":id")
  delete(
    @Param("id")
    id: string,

    @Req()
    req: any,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.deleteBySystem(
        id,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.deleteByTenant(
        id,
        req.tenantId,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.delete(
      id,
      req.companyId,
    );
  }


  /* =====================================================
     TOGGLE ACTIVE / INACTIVE
  ===================================================== */

  @Post(":id/toggle")
  toggle(
    @Param("id")
    id: string,

    @Req()
    req: any,

    @Body()
    body: {
      isActive: boolean;
    },
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.toggleBySystem(
        id,
        body.isActive,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.toggleByTenant(
        id,
        req.tenantId,
        body.isActive,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.toggle(
      id,
      req.companyId,
      body.isActive,
    );
  }


  /* =====================================================
     BALANCE
  ===================================================== */

  @Get(":id/balance")
  getBalance(
    @Param("id")
    id: string,

    @Req()
    req: any,
  ) {

    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.getBalanceBySystem(
        id,
      );
    }


    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId
    ) {
      return this.service.getBalanceByTenant(
        id,
        req.tenantId,
      );
    }


    /* ===================================================
       COMPANY
    =================================================== */

    return this.service.getBalance(
      id,
      req.companyId,
    );
  }
}