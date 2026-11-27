import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import * as path from 'path';

const allowedMimeTypes: Record<string, string[]> = {
  '.pdf': ['application/pdf'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.xls': ['application/vnd.ms-excel'],
  '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
};

let s3Client: S3Client | null = null;

function getS3Client() {
  if (s3Client) return s3Client;

  const region = process.env.AWS_REGION?.trim();
  if (!region) {
    throw new InternalServerErrorException('AWS_REGION wajib diisi.');
  }

  s3Client = new S3Client({ region });
  return s3Client;
}

function getS3Bucket() {
  const bucket = process.env.AWS_S3_BUCKET?.trim();
  if (!bucket) {
    throw new InternalServerErrorException('AWS_S3_BUCKET wajib diisi.');
  }
  return bucket;
}

export async function uploadAssetFile(
  folder: string,
  prefix: string,
  file: Express.Multer.File,
) {
  if (!file?.buffer?.length) {
    throw new BadRequestException('File upload tidak memiliki data.');
  }

  const extension = path.extname(file.originalname).toLowerCase();
  if (!allowedMimeTypes[extension]?.includes(file.mimetype)) {
    throw new BadRequestException('Format file tidak sesuai atau tidak didukung.');
  }

  const filename = `${prefix}-${randomUUID()}-${Date.now()}${extension}`;
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: getS3Bucket(),
      Key: `${folder}/${filename}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      CacheControl: 'private, max-age=3600',
    }),
  );

  return {
    success: true,
    path: `/uploads/${folder}/${filename}`,
    filename,
  };
}
