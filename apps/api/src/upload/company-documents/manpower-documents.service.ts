//===========================================================================
// apps\api\src\upload\company-documents\manpower-documents.service.ts
//===========================================================================

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { ManpowerDocument } from './entities/manpower-document.entity';
import { Manpower } from '../../company-hrd/manpower/entities/manpower.entity';

@Injectable()
export class ManpowerDocumentsService {
  private s3Client: S3Client | null = null;

  constructor(
    @InjectRepository(ManpowerDocument)
    private readonly repo: Repository<ManpowerDocument>,

    @InjectRepository(Manpower)
    private readonly manpowerRepo: Repository<Manpower>,
  ) {}

  private getS3Client() {
    if (this.s3Client) return this.s3Client;

    const region = process.env.AWS_REGION?.trim();
    if (!region) {
      throw new InternalServerErrorException('AWS_REGION wajib diisi.');
    }

    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getS3Bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) {
      throw new InternalServerErrorException('AWS_S3_BUCKET wajib diisi.');
    }

    return bucket;
  }

  async save(companyId: string, manpowerId: string, file: Express.Multer.File) {
    if (!file?.buffer?.length) {
      throw new BadRequestException('File upload tidak memiliki data.');
    }

    // ✅ Ambil manpower untuk mengetahui company pemiliknya
    const manpower = await this.manpowerRepo.findOne({
      where: { id: manpowerId },
      select: ['id', 'company_id'],
    });

    if (!manpower || manpower.company_id !== companyId) {
      throw new NotFoundException('Manpower tidak ditemukan');
    }

    const safeOriginalName = file.originalname
      .replace(/[\\/]/g, '_')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/\.{2,}/g, '.')
      .replace(/^\.+/, '')
      .slice(-180) || 'document';
    const key = `documents-manpower/${companyId}/${manpower.id}/${randomUUID()}-${safeOriginalName}`;

    await this.getS3Client().send(
      new PutObjectCommand({
        Bucket: this.getS3Bucket(),
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        CacheControl: 'private, no-store',
      }),
    );

    const doc = this.repo.create({
      manpower_id: manpower.id,
      company_id: manpower.company_id,
      filename: file.originalname,
      file_path: key,
      mime: file.mimetype,
      size: file.size,
    });

    let saved: ManpowerDocument;
    try {
      saved = await this.repo.save(doc);
    } catch (error) {
      await this.getS3Client().send(
        new DeleteObjectCommand({ Bucket: this.getS3Bucket(), Key: key }),
      ).catch(() => undefined);
      throw error;
    }
    return this.toMetadata(saved);
  }

  async getFile(companyId: string, manpowerId: string, documentId: string) {
    const doc = await this.repo.findOne({
      where: { id: documentId, company_id: companyId, manpower_id: manpowerId },
    });
    if (!doc) throw new NotFoundException('Dokumen tidak ditemukan');

    const keyPrefix = `documents-manpower/${companyId}/${manpowerId}/`;
    const key = doc.file_path;
    const filename = key.startsWith(keyPrefix) ? key.slice(keyPrefix.length) : '';
    if (!filename || filename.includes('/') || filename.includes('..')) {
      throw new NotFoundException('File dokumen tidak tersedia');
    }

    try {
      const object = await this.getS3Client().send(
        new GetObjectCommand({ Bucket: this.getS3Bucket(), Key: key }),
      );
      if (!object.Body) throw new NotFoundException('File dokumen tidak tersedia');
      return { doc, body: object.Body as NodeJS.ReadableStream };
    } catch (error: any) {
      if (
        error instanceof NotFoundException ||
        error?.name === 'NoSuchKey' ||
        error?.$metadata?.httpStatusCode === 404 ||
        error?.name === 'AccessDenied' ||
        error?.Code === 'AccessDenied'
      ) {
        throw new NotFoundException('File dokumen tidak tersedia');
      }
      throw error;
    }
  }

  private toMetadata(doc: ManpowerDocument) {
    return {
      id: doc.id,
      filename: doc.filename,
      mime: doc.mime,
      size: doc.size,
      created_at: doc.created_at,
    };
  }
}
