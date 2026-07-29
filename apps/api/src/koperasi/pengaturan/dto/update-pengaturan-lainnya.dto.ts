//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-lainnya.dto.ts
//================================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePengaturanLainnyaDto } from './create-pengaturan-lainnya.dto';

export class UpdatePengaturanLainnyaDto extends PartialType(
  CreatePengaturanLainnyaDto,
) {}
