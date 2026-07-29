//==============================================================================
// D:\aruna\apps\api\src\company-units\unit-identity\unit-identity.controller.ts
//==============================================================================

import { Controller, Get, Put, Param, Body } from "@nestjs/common";
import { UnitIdentityService } from "./unit-identity.service";
import { UpdateUnitIdentityDto } from "./dto/update-unit-identity.dto";

@Controller("units/:unitUuid/identity")
export class UnitIdentityController {
  constructor(private service: UnitIdentityService) {}

  @Get()
  getIdentity(@Param("unitUuid") unitUuid: string) {
    return this.service.getIdentity(unitUuid);
  }

  @Put()
  updateIdentity(
    @Param("unitUuid") unitUuid: string,
    @Body() dto: UpdateUnitIdentityDto
  ) {
    return this.service.updateIdentity(unitUuid, dto);
  }
}
