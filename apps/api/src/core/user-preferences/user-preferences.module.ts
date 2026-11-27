//============================================================
// apps/api/src/core/user-preferences/user-preferences.module.ts
//============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserPreferencesController } from "./user-preferences.controller";
import { UserPreferencesService } from "./user-preferences.service";
import { UserPreferenceEntity } from "./entities/user-preference.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserPreferenceEntity,
    ]),
  ],

  controllers: [
    UserPreferencesController,
  ],

  providers: [
    UserPreferencesService,
  ],

  exports: [
    UserPreferencesService,
  ],
})
export class UserPreferencesModule {}