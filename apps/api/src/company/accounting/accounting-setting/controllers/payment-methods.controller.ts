//=============================================================================================
// apps/api/src/company/accounting/accounting-setting/controllers/payment-methods.controller.ts
//=============================================================================================

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";

import { AuthContextGuard } from "../../../../system/guards/auth-context.guard";
import { CompanyGuard } from "../../../../system/guards/company.guard";
import { PaymentMethodsService } from "../services/payment-methods.service";
import { CreatePaymentMethodDto } from "../dto/create-payment-method.dto";
import { UpdatePaymentMethodDto } from "../dto/update-payment-method.dto";

@UseGuards(
  AuthContextGuard,
  CompanyGuard,
)
@Controller(
  "company/accounting/payment-methods",
)
export class PaymentMethodsController {
  constructor(
    private readonly service:
      PaymentMethodsService,
  ) {}

  /* =====================================================
     SYSTEM ADMIN CHECK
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
     GET ALL
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Get()
  async findAll(
    @Req() req: any,
  ) {
    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.findAllBySystem();
    }

    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.findAllByTenant(
        req.tenantId,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.findAll(
      req.companyId,
    );
  }


    /* =====================================================
      GET AVAILABLE PAYMENT METHODS
      SYSTEM / COMPANY / TENANT
    ===================================================== */

    @Get("available")
    async getAvailable(
      @Req() req: any,
    ) {
      /* ===================================================
        SYSTEM
      =================================================== */

      if (
        this.isSystemAdmin(req)
      ) {
        return this.service.getAvailablePaymentMethodsBySystem();
      }

      /* ===================================================
        TENANT
      =================================================== */

      if (
        req.tenantId &&
        !req.companyId
      ) {
        return this.service.getAvailablePaymentMethodsByTenant(
          req.tenantId,
        );
      }

      /* ===================================================
        COMPANY / UNIT
      =================================================== */

      if (!req.companyId) {
        throw new BadRequestException(
          "Scope tidak terdeteksi",
        );
      }

      return this.service.getAvailablePaymentMethods(
        req.companyId,
      );
    }  
  /* =====================================================
     GET DETAIL
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Get(":id")
  async findOne(
    @Param("id") id: string,
    @Req() req: any,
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
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.findOneByTenant(
        id,
        req.tenantId,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.findById(
      id,
      req.companyId,
    );
  }

  /* =====================================================
     CREATE
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Post()
  async create(
    @Req() req: any,
    @Body()
    dto: CreatePaymentMethodDto,
  ) {
    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.createBySystem({
        name:
          dto.name,

        type:
          dto.type,

        icon:
          dto.icon ?? null,

        description:
          dto.description ??
          null,

        isPublic:
          dto.is_public ??
          false,
      });
    }

    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.createByTenant({
        name:
          dto.name,

        type:
          dto.type,

        icon:
          dto.icon ?? null,

        description:
          dto.description ??
          null,

        isPublic:
          dto.is_public ??
          false,

        tenantId:
          req.tenantId,
      });
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.create({
      name:
        dto.name,

      type:
        dto.type,

      icon:
        dto.icon ?? null,

      description:
        dto.description ??
        null,

      isPublic:
        dto.is_public ??
        false,

      unit_uuids:
        dto.unit_uuids ??
        [],

      companyId:
        req.companyId,
    });
  }

  /* =====================================================
     UPDATE
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Req() req: any,
    @Body()
    dto: UpdatePaymentMethodDto,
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
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.updateByTenant(
        id,
        dto,
        req.tenantId,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.update(
      id,
      dto,
      req.companyId,
    );
  }

  /* =====================================================
     TOGGLE ACTIVE / INACTIVE
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Patch(":id")
  async toggleActive(
    @Param("id") id: string,
    @Req() req: any,
    @Body()
    body: {
      is_active: boolean;
    },
  ) {
    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.toggleActiveBySystem(
        id,
        body.is_active,
      );
    }

    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.toggleActiveByTenant(
        id,
        req.tenantId,
        body.is_active,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.toggleActive(
      id,
      req.companyId,
      body.is_active,
    );
  }

  /* =====================================================
     TOGGLE PUBLIC / PRIVATE
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Patch(":id/public")
  async togglePublic(
    @Param("id") id: string,
    @Req() req: any,
    @Body()
    body: {
      is_public: boolean;
    },
  ) {
    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.togglePublicBySystem(
        id,
        body.is_public,
      );
    }

    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.togglePublicByTenant(
        id,
        req.tenantId,
        body.is_public,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.togglePublic(
      id,
      req.companyId,
      body.is_public,
    );
  }

  /* =====================================================
     DELETE
     SYSTEM / COMPANY / TENANT
  ===================================================== */

  @Delete(":id")
  async remove(
    @Param("id") id: string,
    @Req() req: any,
  ) {
    /* ===================================================
       SYSTEM
    =================================================== */

    if (
      this.isSystemAdmin(req)
    ) {
      return this.service.removeBySystem(
        id,
      );
    }

    /* ===================================================
       TENANT
    =================================================== */

    if (
      req.tenantId &&
      !req.companyId
    ) {
      return this.service.removeByTenant(
        id,
        req.tenantId,
      );
    }

    /* ===================================================
       COMPANY / UNIT
    =================================================== */

    if (!req.companyId) {
      throw new BadRequestException(
        "Scope tidak terdeteksi",
      );
    }

    return this.service.remove(
      id,
      req.companyId,
    );
  }
}