import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ShuAnggota } from "../shu-perhitungan/entities/shu-anggota.entity";
import { ShuPencairanService } from "./shu-pencairan.service";
import { ShuPencairanController } from "./shu-pencairan.controller";

@Module({
  imports: [TypeOrmModule.forFeature([ShuAnggota])],
  providers: [ShuPencairanService],
  controllers: [ShuPencairanController],
})
export class ShuPencairanModule {}