//=================================================================
// apps\api\src\koperasi\penarikan\penarikan-pdf.controller.ts
//=================================================================

import {
  Controller,
  Get,
  Param,
  Res,
} from "@nestjs/common";
import { Response } from "express";
import { PenarikanPdfService } from "./penarikan-pdf.service";
import { S3ObjectStorageService } from "../../upload/s3-object-storage.service";

@Controller("koperasi/penarikan")
export class PenarikanPdfController {
  constructor(
    private readonly pdfService: PenarikanPdfService,
    private readonly s3Storage: S3ObjectStorageService,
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

    const object = await this.s3Storage.get(pdf.file_path);
    if (!object?.Body) return res.sendStatus(404);
    if (object.ContentLength != null) res.setHeader("Content-Length", object.ContentLength);
    (object.Body as NodeJS.ReadableStream).pipe(res);
  }
}
