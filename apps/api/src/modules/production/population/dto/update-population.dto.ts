//======================================================================
// D:\aruna\apps\api\src\modules\production\population\dto\update-population.dto.ts
//======================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePopulationDto } from './create-population.dto';

export class UpdatePopulationDto extends PartialType(
  CreatePopulationDto,
) {}