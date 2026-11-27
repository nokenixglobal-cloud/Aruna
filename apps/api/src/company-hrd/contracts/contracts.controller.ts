import {
  BadRequestException,
  NotFoundException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Request, Response } from 'express';
import { extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ContractsService } from './contracts.service';
import { S3ObjectStorageService } from '../../upload/s3-object-storage.service';

type CompanyRequest = Request & {
  user?: {
    company_id?: string | null;
    company?: { id?: string | null } | null;
    id?: string | null;
  };
};

const contractFileInterceptor = FileInterceptor('document', {
  storage: memoryStorage(),
  limits: { fileSize: 500 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || extname(file.originalname).toLowerCase() !== '.pdf') {
      callback(new BadRequestException('Lampiran kontrak harus berupa file PDF.'), false);
      return;
    }
    callback(null, true);
  },
});

@Controller('company-hrd/contracts')
@UseGuards(AuthGuard('jwt-user'))
export class ContractsController {
  constructor(
    private readonly service: ContractsService,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  private async saveFile(companyId: string, file?: Express.Multer.File) {
    if (!file) return undefined;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(companyId)) {
      throw new BadRequestException('Company ID tidak valid.');
    }
    const key = `company-contracts/${companyId}/${randomUUID()}.pdf`;
    await this.s3Storage.put(key, file.buffer, file.mimetype);
    file.path = key;
    return file;
  }

  private async sendS3File(file: { file_path: string; file_name: string }, res: Response) {
    const object = await this.s3Storage.get(file.file_path);
    if (!object?.Body) throw new NotFoundException('File kontrak tidak ditemukan di S3.');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.file_name)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    if (object.ContentLength != null) res.setHeader('Content-Length', object.ContentLength);
    return (object.Body as NodeJS.ReadableStream).pipe(res);
  }

  private companyId(req: CompanyRequest) {
    const id = req.user?.company_id ?? req.user?.company?.id;
    if (!id) throw new BadRequestException('Company ID tidak valid.');
    return String(id);
  }

  @Get()
  list(@Req() req: CompanyRequest, @Query('search') search?: string) {
    return this.service.list(this.companyId(req), search ?? '');
  }

  @Get('employees')
  employees(@Req() req: CompanyRequest) {
    return this.service.employees(this.companyId(req));
  }

  @Get('next-number')
  previewNumber(
    @Req() req: CompanyRequest,
    @Query('contract_type') contractType: string,
    @Query('year') year: string,
  ) {
    return this.service.previewNumber(this.companyId(req), contractType, year);
  }

  @Get(':id/document')
  async document(
    @Req() req: CompanyRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res() res: Response,
  ) {
    const file = await this.service.getDocument(this.companyId(req), id);
    return this.sendS3File(file, res);
  }

  @Get(':id/documents/:documentId')
  async versionedDocument(
    @Req() req: CompanyRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('documentId', new ParseUUIDPipe()) documentId: string,
    @Res() res: Response,
  ) {
    const file = await this.service.getDocument(this.companyId(req), id, documentId);
    return this.sendS3File(file, res);
  }

  @Get(':id')
  detail(
    @Req() req: CompanyRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.service.detail(this.companyId(req), id);
  }

  @Post()
  @UseInterceptors(contractFileInterceptor)
  async create(
    @Req() req: CompanyRequest,
    @Body() body: Record<string, unknown>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const companyId = this.companyId(req);
    const storedFile = await this.saveFile(companyId, file);
    return this.service.create(companyId, String(req.user?.id ?? ''), body, storedFile);
  }

  @Put(':id')
  @UseInterceptors(contractFileInterceptor)
  async update(
    @Req() req: CompanyRequest,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: Record<string, unknown>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const companyId = this.companyId(req);
    const storedFile = await this.saveFile(companyId, file);
    return this.service.update(companyId, String(req.user?.id ?? ''), id, body, storedFile);
  }
}
