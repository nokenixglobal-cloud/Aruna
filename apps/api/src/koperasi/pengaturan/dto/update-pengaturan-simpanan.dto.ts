//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-simpanan.dto.ts
//================================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePengaturanSimpananDto } from './create-pengaturan-simpanan.dto';

export class UpdatePengaturanSimpananDto
  extends PartialType(CreatePengaturanSimpananDto) {}
