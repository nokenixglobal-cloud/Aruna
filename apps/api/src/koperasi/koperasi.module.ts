//==================================================
// D:\aruna\apps\api\src\koperasi\koperasi-module.ts
//==================================================

import { Module } from "@nestjs/common";
import { AnggotaModule } from "./anggota/anggota.module";
import { AnggotaMutasiModule } from "./anggota-mutasi/anggota-mutasi.module";
import { SimpananModule } from "./simpanan/simpanan.module";
import { PenarikanModule } from "./penarikan/penarikan.module";
import { SimpananBerjangkaModule } from "./simpanan-berjangka/simpanan-berjangka.module";
import { ShuModule } from "./shu-perhitungan/shu.module";
import { ShuRekapModule } from "./shu-rekap/shu-rekap.module";
import { ShuPencairanModule } from "./shu-pencairan/shu-pencairan.module";
import { RatModule } from "./rat/rat.module";
import { PengaturanKoperasiModule } from "./pengaturan/pengaturan-koperasi.module";

@Module({
  imports: [
    AnggotaModule,
    AnggotaMutasiModule,
    SimpananModule,
    SimpananBerjangkaModule,
    ShuModule,
    PengaturanKoperasiModule,
    ShuRekapModule,
    ShuPencairanModule,
    RatModule,
    PenarikanModule,
  ],
})
export class KoperasiModule {}
