//====================================================================================
// apps\api\src\company\accounting\fund-requests\fund-requests.controller.ts
//====================================================================================

import {
  Body,
  ForbiddenException,
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  StreamableFile,
  Res,
  NotFoundException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CompanyGuard } from "../../../system/guards/company.guard";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { basename, extname } from "path";
import { randomUUID } from "crypto";
import { Readable } from "node:stream";

import { FundRequestsService } from "./fund-requests.service";
import { CreateFundRequestDto } from "./dto/create-fund-request.dto";
import { S3ObjectStorageService } from "../../../upload/s3-object-storage.service";

/* =========================================================
   CONTROLLER
========================================================= */

@Controller("company/accounting/fund-requests")
@UseGuards(AuthGuard("jwt-user"), CompanyGuard)
export class FundRequestsController {
  constructor(
    private readonly fundRequestsService: FundRequestsService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  /* =======================================================
     HELPERS
  ======================================================= */

  /**
   * CompanyGuard menyimpan company context di:
   *
   *   req.companyId
   *
   * dan juga:
   *
   *   req.user.company_id
   *
   * Fallback companyId/company_uuid dipertahankan
   * untuk kompatibilitas dengan struktur auth lama.
   */
  private getCompanyId(req: any): string {
    const companyId =
      req.companyId ??
      req.user?.company_id ??
      req.user?.companyId ??
      req.user?.company_uuid ??
      null;

    if (!companyId) {
      throw new ForbiddenException(
        "Company context tidak ditemukan.",
      );
    }

    return companyId;
  }

  /**
   * Ambil user ID dari context authentication.
   */
  private getUserId(req: any): string {
    const userId =
      req.user?.id ??
      req.user?.userId ??
      req.user?.user_id ??
      null;

    if (!userId) {
      throw new ForbiddenException(
        "User context tidak ditemukan.",
      );
    }

    return userId;
  }

  /* =======================================================
     CREATE
     
     POST
     /company/accounting/fund-requests
  ======================================================= */

  @Post()
  @UseInterceptors(
    FileInterceptor("attachment", {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        const allowed = new Set(["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);
        callback(allowed.has(file.mimetype) ? null : new BadRequestException("Format lampiran harus PDF, JPG, PNG, DOC, atau DOCX."), allowed.has(file.mimetype));
      },
    }),
  )
  async create(
    @Req() req: any,
    @Body() dto: CreateFundRequestDto,
    @UploadedFile()
    file?: Express.Multer.File,
  ) {
    const companyId =
      this.getCompanyId(req);

    const userId =
      this.getUserId(req);

    let attachment: string | null = null;
    if (file) {
      const extension = extname(file.originalname).toLowerCase();
      const key = `fund-requests/${companyId}/${randomUUID()}${extension}`;
      await this.s3Storage.put(key, file.buffer, file.mimetype);
      attachment = key;
    }

    return this.fundRequestsService.create({
      companyId,
      userId,
      dto,
      attachment,
    });
  }

  @Get(":id/attachment")
  async getAttachment(@Req() req: any, @Param("id") id: string, @Res({ passthrough: false }) response: any) {
    const file = await this.fundRequestsService.getAttachment(this.getCompanyId(req), id);
    const object = await this.s3Storage.get(file.key);
    if (!object?.Body) throw new NotFoundException("Lampiran tidak ditemukan di S3.");
    response.setHeader("Content-Type", file.contentType || object.ContentType || "application/octet-stream");
    response.setHeader("Content-Disposition", `inline; filename="${basename(file.fileName)}"`);
    if (object.ContentLength != null) response.setHeader("Content-Length", object.ContentLength);
    const body = object.Body;
    const readable = body instanceof Readable
      ? body
      : Readable.fromWeb(body as import("node:stream/web").ReadableStream);
    return new StreamableFile(readable);
  }

  /* =======================================================
     LIST
     
     GET
     /company/accounting/fund-requests
  ======================================================= */

  @Get()
  async findAll(
    @Req() req: any,
  ) {
    const companyId =
      this.getCompanyId(req);

    return this.fundRequestsService.findAll(
      companyId,
    );
  }

  /* =======================================================
     DETAIL
     
     GET
     /company/accounting/fund-requests/:id
  ======================================================= */

  @Get(":id")
  async findOne(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    const companyId =
      this.getCompanyId(req);

    return this.fundRequestsService.findOne(
      companyId,
      id,
    );
  }

  /* =======================================================
     CANCEL
     
     POST
     /company/accounting/fund-requests/:id/cancel
  ======================================================= */

  @Post(":id/cancel")
  async cancel(
    @Req() req: any,
    @Param("id") id: string,
  ) {
    const companyId =
      this.getCompanyId(req);

    const userId =
      this.getUserId(req);

    return this.fundRequestsService.cancel(
      companyId,
      userId,
      id,
    );
  }
}
