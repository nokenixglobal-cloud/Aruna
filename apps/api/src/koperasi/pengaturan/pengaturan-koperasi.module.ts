//========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\pengaturan-koperasi.module.ts
//========================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// ================= ENTITIES =================
import { PengaturanAnggota } from './entities/pengaturan-anggota.entity';
import { PengaturanSimpanan } from './entities/pengaturan-simpanan.entity';
import { PengaturanShu } from './entities/pengaturan-shu.entity';
import { PengaturanLainnya } from './entities/pengaturan-lainnya.entity';
import { PengaturanTahunBuku } from './entities/pengaturan-tahun-buku.entity';

// ================= SERVICES =================
import { PengaturanAnggotaService } from './services/pengaturan-anggota.service';
import { PengaturanSimpananService } from './services/pengaturan-simpanan.service';
import { PengaturanShuService } from './services/pengaturan-shu.service';
import { PengaturanLainnyaService } from './services/pengaturan-lainnya.service';
import { PengaturanTahunBukuService } from './services/pengaturan-tahun-buku.service';

// ================= CONTROLLERS =================
import { PengaturanAnggotaController } from './controllers/pengaturan-anggota.controller';
import { PengaturanSimpananController } from './controllers/pengaturan-simpanan.controller';
import { PengaturanShuController } from './controllers/pengaturan-shu.controller';
import { PengaturanLainnyaController } from './controllers/pengaturan-lainnya.controller';
import { PengaturanTahunBukuController } from './controllers/pengaturan-tahun-buku.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PengaturanAnggota,
      PengaturanSimpanan,
      PengaturanShu,
      PengaturanLainnya,
      PengaturanTahunBuku,
    ]),
  ],
  controllers: [
    PengaturanAnggotaController,
    PengaturanSimpananController,
    PengaturanShuController,
    PengaturanLainnyaController,
    PengaturanTahunBukuController,
  ],
  providers: [
    PengaturanAnggotaService,
    PengaturanSimpananService,
    PengaturanShuService,
    PengaturanLainnyaService,
    PengaturanTahunBukuService,
  ],
})
export class PengaturanKoperasiModule {}
