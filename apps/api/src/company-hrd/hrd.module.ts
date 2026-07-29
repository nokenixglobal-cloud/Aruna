//================================================
// D:\aruna\apps\api\src\company-hrd\hrd.module.ts
//================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DatabaseModule } from "../database/database.module";

// ================= ENTITIES =================
import { Jabatan } from "./jabatan/entities/jabatan.entity";
import { Manpower } from "./manpower/entities/manpower.entity";

import { StrukturModule } from "./struktur/struktur.module";
import { MutasiModule } from "./mutasi/mutasi.module";
import { EmployeeRequestsModule } from "./employee-requests/employee-requests.module";
import { TeamModule } from "./team/team.module";

// ================= JABATAN =================
import { JabatanController } from "./jabatan/jabatan.controller";
import { JabatanService } from "./jabatan/jabatan.service";
import { JabatanRepository } from "./jabatan/repositories/jabatan.repository";

// ================= MANPOWER =================
import { ManpowerController } from "./manpower/manpower.controller";
import { ManpowerService } from "./manpower/manpower.service";
import { ManpowerRepository } from "./manpower/repositories/manpower.repository";

import { AbsensiController } from './absensi/absensi.controller';
import { AbsensiService } from './absensi/absensi.service';
import { LemburService } from './absensi/lembur/lembur.service';
import { LemburController } from './absensi/lembur/lembur.controller';


@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([
      Jabatan,
      Manpower,
    ]),
    StrukturModule,
    MutasiModule,
    EmployeeRequestsModule,
    TeamModule,
  ],

  controllers: [
    JabatanController,
    ManpowerController,
    AbsensiController,
    LemburController,
  ],

  providers: [
    JabatanService,
    JabatanRepository,

    AbsensiService,
    LemburService,
    ManpowerService,
    ManpowerRepository,
  ],

  exports: [
    JabatanService,
    ManpowerService,
  ],
})
export class HrdModule {}
