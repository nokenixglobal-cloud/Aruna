//======================================================================
// D:\aruna\apps\api\src\upload\products-image\product-upload.service.ts
//======================================================================

import { Injectable } from "@nestjs/common";
import { join } from "path";
import * as fs from "fs";

@Injectable()
export class ProductUploadService {
  /* =======================
   * BASE PATH (KONSISTEN)
   * ======================= */
  private readonly basePath = join(
    process.cwd(),
    "uploads",
    "products-image",
  );

  /* =======================
   * ENSURE DIRECTORY
   * ======================= */
  ensureDir(): void {
    if (!fs.existsSync(this.basePath)) {
      fs.mkdirSync(this.basePath, { recursive: true });
    }
  }

  /* =======================
   * FULL FILE PATH
   * ======================= */
  getFilePath(filename: string): string {
    return join(this.basePath, filename);
  }

  /* =======================
   * DELETE FILE (SAFE)
   * ======================= */
  deleteIfExists(filename: string): void {
    const filePath = this.getFilePath(filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  /* =======================
   * PUBLIC URL
   * ======================= */
  getPublicUrl(filename: string): string {
    return `/uploads/products-image/${filename}`;
  }
}
