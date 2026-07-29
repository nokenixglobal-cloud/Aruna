//=======================================================================
// D:\aruna\apps\api\src\system\system-accounts\system-accounts.module.ts
//=======================================================================

import { Module } from "@nestjs/common";
import { SystemAccountsController } from "./system-accounts.controller";
import { SystemAccountsService } from "./system-accounts.service";

@Module({
  controllers: [SystemAccountsController],
  providers: [SystemAccountsService],
})
export class SystemAccountsModule {}
