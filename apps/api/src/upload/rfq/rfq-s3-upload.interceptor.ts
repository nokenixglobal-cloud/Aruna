import {
  Injectable,
  InternalServerErrorException,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import type { Observable } from "rxjs";
import { promises as fs } from "node:fs";
import { RfqUploadService } from "./rfq-upload.service";

@Injectable()
export class RfqS3UploadInterceptor implements NestInterceptor {
  constructor(private readonly storage: RfqUploadService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const request = context.switchToHttp().getRequest<any>();
    const files = Object.values(request.files ?? {}).flat() as Express.Multer.File[];
    const userId = String(request.user?.id ?? "");
    if (files.length && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(userId)) {
      await this.removeStagingFiles(files);
      throw new InternalServerErrorException("Identitas pengguna tidak tersedia untuk menyimpan lampiran RFQ.");
    }

    try {
      for (const file of files) {
        if (!file?.path || !file.filename) throw new InternalServerErrorException("File staging RFQ tidak valid.");
        const body = await fs.readFile(file.path);
        await this.storage.upload(userId, file.filename, body, file.mimetype || "application/octet-stream");
      }
    } finally {
      await this.removeStagingFiles(files);
    }

    return next.handle();
  }

  private async removeStagingFiles(files: Express.Multer.File[]) {
    await Promise.all(files.map(async (file) => {
      if (!file?.path) return;
      try {
        await fs.unlink(file.path);
      } catch (error: any) {
        if (error?.code !== "ENOENT") throw error;
      }
    }));
  }
}
