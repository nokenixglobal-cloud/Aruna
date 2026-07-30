//===========================================================================
// apps\api\src\company\company-legalitas\dto\update-company-legalitas.dto.ts
//===========================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyLegalitasDto } from './create-company-legalitas.dto';

export class UpdateCompanyLegalitasDto extends PartialType(CreateCompanyLegalitasDto) {}