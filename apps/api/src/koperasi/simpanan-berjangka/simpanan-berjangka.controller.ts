//===================================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\simpanan-berjangka.controller.ts
//===================================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
} from "@nestjs/common";
import { SimpananBerjangkaService } from "./simpanan-berjangka.service";
import { CreateSimpananBerjangkaDto } from "./dto/create-simpanan-berjangka.dto";
import { UpdateSimpananBerjangkaDto } from "./dto/update-simpanan-berjangka.dto";

@Controller("koperasi/simpanan/berjangka")
export class SimpananBerjangkaController {
  constructor(private readonly service: SimpananBerjangkaService) {}

  @Post()
  create(@Body() dto: CreateSimpananBerjangkaDto, @Req() req: any) {
    return this.service.create(dto, req.user.company_id);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user.company_id);
  }

  @Get("summary")
  summary(@Req() req: any) {
    return this.service.getSummary(req.user.company_id);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @Req() req: any) {
    return this.service.findOne(id, req.user.company_id);
  }

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateSimpananBerjangkaDto,
    @Req() req: any
  ) {
    return this.service.update(id, dto, req.user.company_id);
  }

  @Delete(":id")
  remove(@Param("id") id: string, @Req() req: any) {
    return this.service.remove(id, req.user.company_id);
  }
}
