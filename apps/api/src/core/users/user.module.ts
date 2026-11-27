//==================================================
// apps\api\src\system\users\user.module.ts
//==================================================

import { Module } from "@nestjs/common";
import { UserService } from "./user.service";
import { UserGuard } from "./user.guard";

// tambahkan ini
import { TransactionModule } from "../../system/transactions/transaction.module";

@Module({
  imports: [TransactionModule],  // <=== WAJIB supaya TransactionService tersedia

  providers: [UserService, UserGuard],
  exports: [UserService],
})
export class UserModule {}
