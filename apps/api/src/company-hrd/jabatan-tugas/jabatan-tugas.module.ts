//===============================================================
// apps\api\src\company-hrd\jabatan-tugas\jabatan-tugas.module.ts
//===============================================================

import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { JabatanTugasController } from "./jabatan-tugas.controller";
import { JabatanTugasService } from "./jabatan-tugas.service";
import { JabatanTugasRepository } from "./repositories/jabatan-tugas.repository";
import { JabatanTugas } from "./entities/jabatan-tugas.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      JabatanTugas,
    ]),
  ],
  controllers: [
    JabatanTugasController,
  ],
  providers: [
    JabatanTugasService,
    JabatanTugasRepository,
  ],
  exports: [
    JabatanTugasService,
  ],
})
export class JabatanTugasModule {}