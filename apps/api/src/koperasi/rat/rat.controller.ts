//==============================================================
// D:\aruna\apps\api\src\koperasi\rat\rat.controller.ts
//==============================================================

import {
  Controller,
  Get,
  Param,
  Req,
  Res,
  BadRequestException,
} from "@nestjs/common";
import { Response } from "express";
import { RatService } from "./rat.service";

@Controller("koperasi/rat")
export class RatController {
  constructor(private readonly service: RatService) {}

  // ⚠️ HARUS DI ATAS (hindari ketangkap param)
  @Get("active")
  findActive(@Req() req: any) {
    return this.service.findActive(req.user.company_id);
  }

  // ✅ EXPORT RAT PDF
  @Get("export/pdf")
  async exportPdf(
    @Req() req: any,
    @Res() res: Response
  ) {
    const pdfBuffer = await this.service.exportPdf(
      req.user.company_id
    );

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=RAT.pdf`,
    });

    res.send(pdfBuffer);
  }

  // ✅ BY TAHUN (AMAN)
  @Get("tahun/:tahun")
  findByTahun(
    @Param("tahun") tahun: string,
    @Req() req: any
  ) {
    const year = Number(tahun);
    if (!Number.isInteger(year)) {
      throw new BadRequestException("Tahun buku tidak valid");
    }

    return this.service.findByTahun(
      req.user.company_id,
      year
    );
  }
}