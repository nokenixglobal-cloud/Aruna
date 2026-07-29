//======================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\dto\update-assembled-product.dto.ts
//======================================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreateAssembledProductDto } from './create-assembled-product.dto';

export class UpdateAssembledProductDto extends PartialType(
  CreateAssembledProductDto,
) {}