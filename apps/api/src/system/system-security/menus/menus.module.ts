//==========================================================
// apps\api\src\system\system-security\menus\menus.module.ts
//==========================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MenusService } from "./menus.service";
import { MenusController } from "./menus.controller";
import { MenuEntity } from "../../system-security/menus/entity//menu.entity";
import { PermissionEntity } from "../permissions/entity/permission.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MenuEntity,
      PermissionEntity, // 🔥 TAMBAHKAN INI
    ]),
  ],
  controllers: [MenusController],
  providers: [MenusService],
})
export class MenusModule {}