//==================================================================
// D:\aruna\apps\api\src\koperasi\shu-rekap\shu-rekap.controller.ts
//==================================================================

import { Controller, Get, Post, Body, Param, Req } from "@nestjs/common";
import { ShuRekapService } from "./shu-rekap.service";

@Controller("koperasi/shu-rekap")
export class ShuRekapController {
  constructor(private readonly service: ShuRekapService) {}

	@Get(":tahun")
	findByTahun(
		@Param("tahun") tahun: number,
		@Req() req: any
	) {
		return this.service.findByTahun(
			req.user.company_id,
			Number(tahun)
		);
	}

  @Post()
  createOrUpdate(@Body() payload: any) {
    return this.service.createOrUpdate(payload);
  }

  @Post(":id/lock")
  lock(@Param("id") id: string) {
    return this.service.lock(id);
  }
}
