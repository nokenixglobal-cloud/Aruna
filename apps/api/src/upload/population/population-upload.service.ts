import { Injectable, InternalServerErrorException } from "@nestjs/common";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { promises as fs } from "node:fs";
import type { Express } from "express";

const POPULATION_TYPES = new Set(["documents", "gallery", "images", "videos"]);

@Injectable()
export class PopulationUploadService {
  private s3Client: S3Client | null = null;

  private getClient() {
    if (this.s3Client) return this.s3Client;
    const region = process.env.AWS_REGION?.trim();
    if (!region) throw new InternalServerErrorException("AWS_REGION wajib diisi.");
    this.s3Client = new S3Client({ region });
    return this.s3Client;
  }

  private getBucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) throw new InternalServerErrorException("AWS_S3_BUCKET wajib diisi.");
    return bucket;
  }

  async upload(type: string, filename: string, file: Express.Multer.File) {
    if (!POPULATION_TYPES.has(type)) throw new InternalServerErrorException("Jenis file populasi tidak valid.");
    const body = file.buffer ?? (file.path ? await fs.readFile(file.path) : null);
    if (!body) throw new InternalServerErrorException("File upload populasi tidak memiliki data.");

    await this.getClient().send(new PutObjectCommand({
      Bucket: this.getBucket(),
      Key: `population/${type}/${filename}`,
      Body: body,
      ContentType: file.mimetype || "application/octet-stream",
      CacheControl: "private, max-age=300",
    }));
    return this.getPublicUrl(type, filename);
  }

  getPublicUrl(type: string, filename: string): string {
    if (!POPULATION_TYPES.has(type)) throw new InternalServerErrorException("Jenis file populasi tidak valid.");
    return `/uploads/population/${type}/${filename}`;
  }

  async deletePublicUrl(value: unknown) {
    const raw = String(value ?? "").trim().split("?", 1)[0];
    const match = raw.match(/^\/uploads\/population\/(documents|gallery|images|videos)\/([^/]+)$/i);
    if (!match || !/^population-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.[a-z0-9]{1,10}$/i.test(match[2])) return;
    await this.getClient().send(new DeleteObjectCommand({
      Bucket: this.getBucket(),
      Key: `population/${match[1].toLowerCase()}/${match[2]}`,
    }));
  }
}
