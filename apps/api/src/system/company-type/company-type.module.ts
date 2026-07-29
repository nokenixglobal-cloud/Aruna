//=================================================================
// D:\aruna\apps\api\src\system\company-type\company-type.module.ts
//=================================================================

import { Module } from "@nestjs/common";
import { CompanyTypeService } from "./company-type.service";
import { CompanyTypeController } from "./company-type.controller";
import { CompanyTypePublicController } from "./company-type.public.controller";

@Module({
  controllers: [
    CompanyTypeController,        // admin
    CompanyTypePublicController,  // public
  ],
  providers: [CompanyTypeService],
  exports: [CompanyTypeService],
})
export class CompanyTypeModule {}
