// ================================================
// apps\api\src\modules\inventory\population-source\dto\update-population-source.dto.ts
// ================================================
import { PartialType } from "@nestjs/mapped-types";
import { CreatePopulationSourceDto } from "./create-population-source.dto";

export class UpdatePopulationSourceDto extends PartialType(
  CreatePopulationSourceDto,
) {}