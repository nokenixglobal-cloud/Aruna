//=====================================================================
// apps/api/src/master/bidang-usaha/dto/update-bidang-usaha.dto.ts
//=====================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  CreateBidangUsahaDto,
} from "./create-bidang-usaha.dto";

export class UpdateBidangUsahaDto
  extends PartialType(
    CreateBidangUsahaDto,
  ) {}