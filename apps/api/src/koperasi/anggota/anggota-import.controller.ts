//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\anggota-import.controller.ts
//==========================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AnggotaImportService } from "./anggota-import.service";

@Controller("koperasi/anggota")
export class AnggotaImportController {
  constructor(
    private readonly importService: AnggotaImportService
  ) {}

  @Post("import")
  @UseInterceptors(FileInterceptor("file"))
  async importAnggota(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any
  ) {
    const companyId = req.user.company_id;
    return this.importService.importExcel(file, companyId);
  }
}
