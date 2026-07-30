//==============================================================================
// apps\api\src\upload\company-legalitas\company-legalitas-upload.service.ts
//==============================================================================

import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class CompanyLegalitasUploadService {
  private uploadDir = path.join(
    process.cwd(),
    'uploads/company-legalitas',
  );

  async handleUpload(file: Express.Multer.File) {
    if (!file) {
      throw new Error('File tidak ditemukan');
    }

    // pastikan folder ada
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }

    const ext = path.extname(file.originalname);
    const filename = `legalitas-doc-${randomUUID()}-${Date.now()}${ext}`;

    const filepath = path.join(this.uploadDir, filename);

    fs.writeFileSync(filepath, file.buffer);

    return {
      fileName: filename,
      filePath: `uploads/company-legalitas/${filename}`,
      url: `/${'uploads/company-legalitas'}/${filename}`,
    };
  }
}