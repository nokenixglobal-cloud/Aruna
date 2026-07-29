//=================================================================
// D:\aruna\apps\api\src\koperasi\penarikan\penarikan-pdf.controller.ts
//=================================================================

import {
  Controller,
  Get,
  Param,
  Res,
} from "@nestjs/common";
import { Response } from "express";
import * as fs from "fs";
import { PenarikanPdfService } from "./penarikan-pdf.service";

@Controller("koperasi/penarikan")
export class PenarikanPdfController {
  constructor(
    private readonly pdfService: PenarikanPdfService
  ) {}

  @Get("pdf/:auditId")
  async downloadPdf(
    @Param("auditId") auditId: string,
    @Res() res: Response
  ) {
    const pdf = await this.pdfService.generatePdfPenarikan(
      auditId
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${pdf.file_name}"`
    );
    res.setHeader("Content-Type", "application/pdf");

    const stream = fs.createReadStream(pdf.file_path);
    stream.pipe(res);
  }
}