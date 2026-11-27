import { Injectable, InternalServerErrorException } from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

@Injectable()
export class RfqUploadService {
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

  async upload(userId: string, filename: string, body: Buffer, contentType: string) {
    await this.getClient().send(new PutObjectCommand({
      Bucket: this.getBucket(),
      Key: `rfq/${userId}/${filename}`,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, max-age=300",
    }));
  }

  async uploadGeneratedPdf(userId: string, filename: string, body: Buffer) {
    await this.upload(userId, filename, body, "application/pdf");
  }

  async getBuffer(key: string): Promise<Buffer | null> {
    const safeKey = key.replace(/\\/g, "/");
    const segments = safeKey.split("/");
    if (!safeKey || segments.some((part) => !part || part === "." || part === "..")) return null;
    try {
      const object = await this.getClient().send(new GetObjectCommand({
        Bucket: this.getBucket(),
        Key: safeKey,
      }));
      if (!object.Body) return null;
      return Buffer.from(await object.Body.transformToByteArray());
    } catch (error: any) {
      if (error?.name === "NoSuchKey" || error?.$metadata?.httpStatusCode === 404 || error?.name === "AccessDenied") {
        return null;
      }
      throw error;
    }
  }

  async getBufferFromUploadUrl(value: unknown, folder?: string): Promise<Buffer | null> {
    const raw = String(value ?? "").trim().split("?", 1)[0];
    if (!raw || /^https?:\/\//i.test(raw)) return null;
    const key = raw.startsWith("/uploads/")
      ? raw.slice("/uploads/".length)
      : folder
        ? `${folder}/${raw.replace(/^\/+/, "")}`
        : "";
    return this.getBuffer(key);
  }

  async deleteUploadUrl(value: unknown) {
    const raw = String(value ?? "").trim().split("?", 1)[0];
    const match = raw.match(/^\/uploads\/rfq\/([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})\/([^/]+)$/i);
    if (!match) return;
    await this.getClient().send(new DeleteObjectCommand({
      Bucket: this.getBucket(),
      Key: `rfq/${match[1]}/${match[2]}`,
    }));
  }
}
