//=======================================
// apps\api\src\company-hrd\hrd.module.ts
//=======================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../database/database.module';

// ================= ENTITIES =================
import { Jabatan } from './jabatan/entities/jabatan.entity';
import { Manpower } from './manpower/entities/manpower.entity';

import { StrukturModule } from './struktur/struktur.module';
import { MutasiModule } from './mutasi/mutasi.module';
import { EmployeeRequestsModule } from './employee-requests/employee-requests.module';
import { TeamModule } from './team-access/team.module';
import { JabatanTugasModule } from './jabatan-tugas/jabatan-tugas.module';
import { JabatanTanggungjawabModule } from './jabatan-tanggungjawab/jabatan-tanggungjawab.module';

// ================= JABATAN =================
import { JabatanController } from './jabatan/jabatan.controller';
import { JabatanService } from './jabatan/jabatan.service';
import { JabatanRepository } from './jabatan/repositories/jabatan.repository';

// ================= MANPOWER =================
import { ManpowerController } from './manpower/manpower.controller';
import { ManpowerService } from './manpower/manpower.service';
import { ManpowerRepository } from './manpower/repositories/manpower.repository';

import { AbsensiController } from './absensi/absensi.controller';
import { AbsensiService } from './absensi/absensi.service';
import { LemburService } from './absensi/lembur/lembur.service';
import { LemburController } from './absensi/lembur/lembur.controller';
import { WorkSchedulesController } from './work-schedules/work-schedules.controller';
import { WorkSchedulesService } from './work-schedules/work-schedules.service';
import { PayrollSettingsController } from './payroll-settings/payroll-settings.controller';
import { PayrollSettingsService } from './payroll-settings/payroll-settings.service';
import { PayrollController } from './payroll/payroll.controller';
import { PayrollService } from './payroll/payroll.service';
import { ContractsModule } from './contracts/contracts.module';
import { ApprovalEngineModule } from '../core/approval-engine/approval-engine.module';

@Module({
  imports: [
    DatabaseModule,
    ApprovalEngineModule,
    TypeOrmModule.forFeature([Jabatan, Manpower]),
    StrukturModule,
    MutasiModule,
    EmployeeRequestsModule,
    TeamModule,
    JabatanTugasModule,
    JabatanTanggungjawabModule,
    ContractsModule,
  ],

  controllers: [
    JabatanController,
    ManpowerController,
    AbsensiController,
    LemburController,
    WorkSchedulesController,
    PayrollSettingsController,
    PayrollController,
  ],

  providers: [
    JabatanService,
    JabatanRepository,

    AbsensiService,
    LemburService,
    WorkSchedulesService,
    PayrollSettingsService,
    PayrollService,
    ManpowerService,
    ManpowerRepository,
  ],

  exports: [JabatanService, ManpowerService],
})
export class HrdModule {}
