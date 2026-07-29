//============================================================================
// D:\aruna\apps\api\src\system\bidang-usaha\bidang-usaha.public.controller.ts
//============================================================================

import { Controller, Get } from "@nestjs/common";
import { BidangUsahaService } from "./bidang-usaha.service";

@Controller("operations/bidang-usaha")
export class BidangUsahaPublicController {
  constructor(private readonly service: BidangUsahaService) {}

  @Get()
  async findAll() {
    return await this.service.findAll();
  }
}
