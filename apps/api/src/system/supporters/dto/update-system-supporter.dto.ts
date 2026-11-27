//=====================================================================
// apps/api/src/system/supporters/dto/update-system-supporter.dto.ts
//=====================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  CreateSystemSupporterDto,
} from "./create-system-supporter.dto";

export class UpdateSystemSupporterDto
  extends PartialType(
    CreateSystemSupporterDto,
  ) {}