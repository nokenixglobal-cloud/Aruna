//=====================================================================
// apps/api/src/system/sponsors/dto/update-system-sponsor.dto.ts
//=====================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  CreateSystemSponsorDto,
} from "./create-system-sponsor.dto";

export class UpdateSystemSponsorDto
  extends PartialType(
    CreateSystemSponsorDto,
  ) {}