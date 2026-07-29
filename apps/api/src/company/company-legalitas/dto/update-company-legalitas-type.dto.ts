//=========================================================================================
// D:\aruna\apps\api\src\company\company-legalitas\dto\update-company-legalitas-type.dto.ts
//=========================================================================================

import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyLegalitasTypeDto } from './create-company-legalitas-type.dto';

export class UpdateCompanyLegalitasTypeDto extends PartialType(CreateCompanyLegalitasTypeDto) {}