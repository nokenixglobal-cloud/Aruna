//============================================================================
// apps/api/src/master/bidang-usaha/bidang-usaha.public.controller.ts
//============================================================================

import {
  Controller,
  Get,
} from "@nestjs/common";

import { BidangUsahaService } from "./bidang-usaha.service";

@Controller("master/public/business-fields")
export class BidangUsahaPublicController {
  constructor(
    private readonly service: BidangUsahaService,
  ) {}

  @Get()
  async findAll() {
    return this.service.findAll();
  }
}