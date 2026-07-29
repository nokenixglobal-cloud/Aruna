//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-reasons\outflow-reasons.controller.ts
//=============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";

import { OutflowReasonsService } from "./outflow-reasons.service";
import { CreateOutflowReasonDto } from "./dto/create-outflow-reason.dto";
import { UpdateOutflowReasonDto } from "./dto/update-outflow-reason.dto";

@Controller("units/:unitUuid/product-outflow-reasons")
export class OutflowReasonsController {
  constructor(
    private readonly service: OutflowReasonsService
  ) {}

  @Get()
  findAll(
    @Param("unitUuid") unitUuid: string
  ) {
    return this.service.findAll(unitUuid);
  }

  @Post()
  create(
    @Param("unitUuid") unitUuid: string,
    @Body() dto: CreateOutflowReasonDto
  ) {
    return this.service.create(
      unitUuid,
      dto
    );
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateOutflowReasonDto
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(
    @Param("id") id: string
  ) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(
    @Param("id") id: string
  ) {
    return this.service.remove(id);
  }
}