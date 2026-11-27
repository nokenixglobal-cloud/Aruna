//================================================================
// apps\api\src\core\onboarding-step\onboarding-step.controller.ts 
//================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from "@nestjs/common";

import {
  OnboardingStepService,
} from "./onboarding-step.service";

import {
  CreateOnboardingStepDto,
} from "./dto/create-onboarding-step.dto";

import {
  UpdateOnboardingStepDto,
} from "./dto/update-onboarding-step.dto";

@Controller("onboarding-steps")
export class OnboardingStepController {

  constructor(
    private readonly service:
      OnboardingStepService,
  ) {}

  /* =====================================================
     CONTEXT
  ===================================================== */

  @Get("context")
  getForContext(
    @Query("company_type_kode")
    companyTypeKode?: string,

    @Query("bidang_usaha_id")
    bidangUsahaId?: string,
  ) {

    return this.service.getForContext(
      companyTypeKode,
      bidangUsahaId,
    );
  }

  /* =====================================================
     CRUD
  ===================================================== */

  @Post()
  create(
    @Body()
    dto: CreateOnboardingStepDto,
  ) {

    return this.service.create(dto);
  }

  @Get()
  findAll() {

    return this.service.findAll();
  }

  @Get(":id")
  findOne(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,
  ) {

    return this.service.findOne(id);
  }

  @Put(":id")
  update(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,

    @Body()
    dto: UpdateOnboardingStepDto,
  ) {

    return this.service.update(
      id,
      dto,
    );
  }

  @Delete(":id")
  remove(
    @Param(
      "id",
      new ParseUUIDPipe(),
    )
    id: string,
  ) {

    return this.service.remove(id);
  }
}