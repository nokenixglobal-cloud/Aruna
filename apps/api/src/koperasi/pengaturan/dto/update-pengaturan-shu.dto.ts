//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-shu.dto.ts
//===========================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePengaturanShuDto } from './create-pengaturan-shu.dto';

export class UpdatePengaturanShuDto
  extends PartialType(CreatePengaturanShuDto) {}
