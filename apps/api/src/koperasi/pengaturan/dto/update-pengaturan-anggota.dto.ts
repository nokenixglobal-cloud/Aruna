//===============================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\dto\update-pengaturan-anggota.dto.ts
//===============================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreatePengaturanAnggotaDto } from './create-pengaturan-anggota.dto';

export class UpdatePengaturanAnggotaDto extends PartialType(
  CreatePengaturanAnggotaDto,
) {}
