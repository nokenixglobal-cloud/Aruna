//========================================================================================
// D:\aruna\apps\api\src\company\documents\format-documents\format.documents.controller.ts
//========================================================================================

import { Controller, Post, Body, Get, Query } from "@nestjs/common";
import { FormatDocumentsService } from "./format-documents.service";
import { AssignFormatDto } from "./dto/assign-format.dto";
import { Param } from "@nestjs/common";

@Controller("documents/format/company")
export class FormatDocumentsController {
  constructor(private readonly service: FormatDocumentsService) {}

  @Post("assign")
  assign(@Body() dto: AssignFormatDto) {
    return this.service.assign(dto);
  }

  @Get()
  findByCompany(@Query("company_id") companyId: string) {
    return this.service.findByCompany(companyId);
  }
  
  @Post(":id/reset")
  reset(@Param("id") id: string) {
    return this.service.reset(id);
  }

}