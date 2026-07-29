//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\dto\update-budget-allocation.dto.ts
//================================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateBudgetAllocationDto } from "./create-budget-allocation.dto";

export class UpdateBudgetAllocationDto extends PartialType(CreateBudgetAllocationDto) {}