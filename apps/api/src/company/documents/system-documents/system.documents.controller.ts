//===============================================================================
// apps\api\src\company\documents\system-documents\system.documents.controller.ts
//===============================================================================

import {
  Controller,
  BadRequestException,
  Post,
  Get,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  Body,
  Res,
  NotFoundException,
  ForbiddenException,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import type { Response, Request } from "express";
import * as path from "path";
import { randomUUID } from "crypto";

import { SystemDocumentsService } from "./system.documents.service";
import { Roles } from "../../../common/decorators/roles.decorator";
import { documentFileFilter } from "../../../common/multer/file-filter";
import { S3ObjectStorageService } from "../../../upload/s3-object-storage.service";

@Controller("documents/system")
export class SystemDocumentsController {
  constructor(
    private readonly systemDocumentsService: SystemDocumentsService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  /* =====================================================
     HELPERS
  ===================================================== */

  private getUser(req: Request): any {
    return req.user as any;
  }

  private isSuperAdmin(user: any): boolean {
    return user?.role === "super_admin";
  }

  /* =====================================================
     COMPANY DOCUMENT
  ===================================================== */

  @Roles("owner", "general_manager", "users")
  @Post("company/upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      fileFilter: documentFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadCompanyDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @Req() req: Request,
  ) {
    const user = this.getUser(req);

    const companyId = Number(body.company_id);
    if (!companyId) {
      throw new ForbiddenException("company_id wajib dikirim");
    }

    if (!this.isSuperAdmin(user)) {
      const userCompanyId = Number(user.company_id);
      if (!userCompanyId || userCompanyId !== companyId) {
        throw new ForbiddenException("Akses company ditolak");
      }
    }

    const filePath = await this.saveTenantDocument("company", companyId, file);

    const saved =
      await this.systemDocumentsService.saveCompanyDocument({
        company_id: companyId,
        jenis_dokumen: body.jenis_dokumen,
        file_url: filePath,
      });

    return {
      id: saved.id,
      jenis_dokumen: body.jenis_dokumen,
      file_url: filePath,
    };
  }

  @Roles("owner", "general_manager", "users")
  @Get("company")
  async listCompanyDocuments(
    @Query("company_id") companyId: string,
    @Req() req: Request,
  ) {
    const cid = Number(companyId);

    if (!cid) {
      throw new ForbiddenException("company_id wajib dikirim");
    }

    const user = this.getUser(req);

    if (!this.isSuperAdmin(user)) {
      const userCompanyId = Number(user.company_id);
      if (!userCompanyId || userCompanyId !== cid) {
        throw new ForbiddenException("Akses company ditolak");
      }
    }

    return this.systemDocumentsService.listCompanyDocuments(cid);
  }

  @Roles("owner", "general_manager", "users")
  @Get("company/:id/download")
  async downloadCompanyDocument(
    @Param("id") id: string,
    @Res() res: Response,
  ) {
    const doc =
      await this.systemDocumentsService.getCompanyDocumentFile(Number(id));

    if (!doc) {
      throw new NotFoundException("Document not found");
    }

    if (!doc.file_url) {
      throw new NotFoundException("Template tidak memiliki file fisik");
    }

    return this.streamTenantDocument(doc.file_url, res);
  }

  /* =====================================================
     UNIT DOCUMENT
  ===================================================== */

  @Roles("owner", "general_manager", "users")
  @Post("unit/upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      fileFilter: documentFileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadUnitDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @Req() req: Request,
  ) {
    const user = this.getUser(req);
    const unitId = Number(body.unit_id);

    if (!unitId) {
      throw new ForbiddenException("unit_id wajib dikirim");
    }

    if (!this.isSuperAdmin(user)) {
      const unitIds = (user.units || []).map((u: any) => Number(u.id));
      if (!unitIds.includes(unitId)) {
        throw new ForbiddenException("Akses unit usaha ditolak");
      }
    }

    const filePath = await this.saveTenantDocument("unit", unitId, file);

    const saved =
      await this.systemDocumentsService.saveUnitDocument({
        unit_id: unitId,
        jenis_dokumen: body.jenis_dokumen,
        file_url: filePath,
      });

    return {
      id: saved.id,
      jenis_dokumen: body.jenis_dokumen,
      file_url: filePath,
    };
  }

  @Roles("owner", "general_manager", "users")
  @Get("unit")
  async listUnitDocuments(
    @Query("unit_id") unitId: string,
    @Req() req: Request,
  ) {
    const uid = Number(unitId);

    if (!uid) {
      throw new ForbiddenException("unit_id wajib dikirim");
    }

    const user = this.getUser(req);

    if (!this.isSuperAdmin(user)) {
      const unitIds = (user.units || []).map((u: any) => Number(u.id));
      if (!unitIds.includes(uid)) {
        throw new ForbiddenException("Akses unit usaha ditolak");
      }
    }

    return this.systemDocumentsService.listUnitDocuments(uid);
  }

  @Roles("owner", "general_manager", "users")
  @Get("unit/:id/download")
  async downloadUnitDocument(
    @Param("id") id: string,
    @Res() res: Response,
  ) {
    const doc =
      await this.systemDocumentsService.getUnitDocumentFile(Number(id));

    if (!doc) {
      throw new NotFoundException("Document not found");
    }

    if (!doc.file_url) {
      throw new NotFoundException("Template tidak memiliki file fisik");
    }

    return this.streamTenantDocument(doc.file_url, res);
  }

  private async saveTenantDocument(type: "company" | "unit", id: number, file: Express.Multer.File) {
    if (!file?.buffer?.length) throw new BadRequestException("File upload kosong");
    const originalName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "document";
    const filename = `${randomUUID()}-${originalName}`;
    const key = `system/tenant-documents/${type}-${id}/${filename}`;
    await this.s3Storage.put(key, file.buffer, file.mimetype || "application/octet-stream");
    return key;
  }

  private async streamTenantDocument(fileUrl: string, res: Response) {
    const key = String(fileUrl ?? "").replace(/^\/?(?:uploads\/)?/, "");
    if (!/^system\/tenant-documents\/(?:company|unit)-\d+\/[a-zA-Z0-9._-]+$/.test(key)) {
      throw new NotFoundException("File not found");
    }
    const object = await this.s3Storage.get(key);
    if (!object?.Body) throw new NotFoundException("File not found");
    const filename = path.basename(key).replace(/[\r\n"\\]/g, "_");
    res.setHeader("Content-Type", object.ContentType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    if (object.ContentLength != null) res.setHeader("Content-Length", object.ContentLength);
    return (object.Body as NodeJS.ReadableStream).pipe(res);
  }
}
