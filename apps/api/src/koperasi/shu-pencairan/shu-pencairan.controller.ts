//================================================================
// apps\api\src\koperasi\shu-pencairan\shu-pencairan.controller.ts
//================================================================

import { Controller, Get, Param, Patch, Body } from "@nestjs/common";
import { ShuPencairanService } from "./shu-pencairan.service";

@Controller("koperasi/shu/pencairan")
export class ShuPencairanController {
  constructor(private readonly service: ShuPencairanService) {}

  // LIST
  @Get(":shuPerhitunganId")
  findAll(@Param("shuPerhitunganId") id: string) {
    return this.service.findAll(id);
  }

  // SUMMARY
  @Get(":shuPerhitunganId/summary")
  summary(@Param("shuPerhitunganId") id: string) {
    return this.service.summary(id);
  }

	@Get("detail/:id")
	findDetail(@Param("id") id: string) {
		return this.service.findDetail(id);
	}  
	
  // UPDATE STATUS
  @Patch(":id/status")
  updateStatus(
    @Param("id") id: string,
    @Body("status") status: "proses" | "cair"
  ) {
    return this.service.updateStatus(id, status);
  }
}