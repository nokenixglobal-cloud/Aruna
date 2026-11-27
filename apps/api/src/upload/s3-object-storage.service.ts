import { Injectable, InternalServerErrorException } from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  GetObjectCommandOutput,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

@Injectable()
export class S3ObjectStorageService {
  private client: S3Client | null = null;

  async put(key: string, body: Buffer, contentType: string) {
    if (!body?.length) throw new InternalServerErrorException("File upload kosong.");
    await this.clientInstance().send(new PutObjectCommand({
      Bucket: this.bucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, max-age=3600",
    }));
  }

  async get(key: string): Promise<GetObjectCommandOutput | null> {
    try {
      return await this.clientInstance().send(new GetObjectCommand({
        Bucket: this.bucket(),
        Key: key,
      }));
    } catch (error: any) {
      if (error?.name === "NoSuchKey" || error?.$metadata?.httpStatusCode === 404 || error?.name === "AccessDenied") {
        return null;
      }
      throw error;
    }
  }

  async delete(key: string) {
    await this.clientInstance().send(new DeleteObjectCommand({
      Bucket: this.bucket(),
      Key: key,
    }));
  }

  private bucket() {
    const bucket = process.env.AWS_S3_BUCKET?.trim();
    if (!bucket) throw new InternalServerErrorException("AWS_S3_BUCKET belum dikonfigurasi.");
    return bucket;
  }

  private clientInstance() {
    if (this.client) return this.client;
    const region = process.env.AWS_REGION?.trim();
    if (!region) throw new InternalServerErrorException("AWS_REGION belum dikonfigurasi.");
    this.client = new S3Client({ region });
    return this.client;
  }
}
