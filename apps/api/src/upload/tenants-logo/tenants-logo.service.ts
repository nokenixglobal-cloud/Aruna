//=========================================================
// apps/api/src/upload/tenants-logo/tenants-logo.service.ts
//=========================================================

import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { extname, join } from 'path';
import {
  existsSync,
  mkdirSync,
  unlinkSync,
  renameSync,
} from 'fs';

@Injectable()
export class TenantsLogoService {
  private uploadDir = join(process.cwd(), 'uploads', 'tenants-logo');

  private publicBaseUrl =
    process.env.APP_URL || 'http://localhost:4000';

  constructor() {
    // Ensure directory exists
    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async handleUpload(file: Express.Multer.File, tenantId: string) {
    // ================= BASIC VALIDATION =================
    if (!file) throw new BadRequestException('File tidak ditemukan');
    if (!tenantId) throw new BadRequestException('Tenant tidak valid');

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File harus berupa gambar');
    }

    // ================= FIXED FILENAME =================
    const extension = extname(file.originalname).toLowerCase();
    const filename = `tenant-${tenantId}${extension}`;
    const finalPath = join(this.uploadDir, filename);

    // ================= DELETE OLD FILE =================
    if (existsSync(finalPath)) {
      unlinkSync(finalPath);
    }

    // ================= RENAME FILE FROM MULTER =================
    // Multer sudah simpan file → kita hanya rename ke nama tetap
    renameSync(file.path, finalPath);

    // ================= CACHE BUST =================
    const version = Date.now();

    return {
      url: `/uploads/tenants-logo/${filename}?v=${version}`,
      filename,
    };
  }
}
