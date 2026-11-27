//===========================================
// apps\api\src\core\base-menus\menu.module.ts
//===========================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuEntity  } from './entities/menu.entity';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { CompanyUnitEntity } from "../../company-units/entities/company-units.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MenuEntity ,
      CompanyUnitEntity,
    ]),
  ],
  controllers: [MenuController],
  providers: [MenuService],
  exports: [MenuService],
})
export class MenuModule {}