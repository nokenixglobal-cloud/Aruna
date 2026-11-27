//======================================================
// apps/api/src/dashboard/dashboard.module.ts
//======================================================

import {
  Module,
} from "@nestjs/common";

import {
  DashboardController,
} from "./dashboard.controller";

import {
  DashboardService,
} from "./dashboard.service";

/* =====================================================
   MODULE
===================================================== */

@Module({
  controllers: [
    DashboardController,
  ],

  providers: [
    DashboardService,
  ],

  exports: [
    DashboardService,
  ],
})
export class DashboardModule {}