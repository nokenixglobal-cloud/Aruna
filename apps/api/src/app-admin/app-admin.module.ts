//====================================================
// D:\aruna\apps\api\src\app-admin\app-admin.module.ts
//====================================================

import { Module } from "@nestjs/common";
import { RouterModule } from "@nestjs/core";

import { AdminModule } from "../system/admin/admin.module";

@Module({
  imports: [
    RouterModule.register([
      {
        path: "admin",
        module: AdminModule,
      },
    ]),
  ],
})
export class AppAdminModule {}
