//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-tahun-buku.dto.ts
//===========================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePengaturanTahunBukuDto } from './create-pengaturan-tahun-buku.dto';

export class UpdatePengaturanTahunBukuDto extends PartialType(
  CreatePengaturanTahunBukuDto,
) {}
