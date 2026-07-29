//=====================================================================
// D:\aruna\apps\api\src\upload\population\population-upload.service.ts
//=====================================================================

import { Injectable } from "@nestjs/common";
import { join } from "path";
import * as fs from "fs";

@Injectable()
export class PopulationUploadService {
  /* ==================================
   * BASE PATH
   * ================================== */
  private readonly basePath = join(
    process.cwd(),
    "uploads",
    "population"
  );

  /* ==================================
   * ENSURE DIRECTORY
   * ================================== */
  ensureDir(type: string): void {
    const dir = join(
      this.basePath,
      type
    );

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {
        recursive: true,
      });
    }
  }

  /* ==================================
   * FULL FILE PATH
   * ================================== */
  getFilePath(
    type: string,
    filename: string
  ): string {
    return join(
      this.basePath,
      type,
      filename
    );
  }

  /* ==================================
   * DELETE FILE SAFE
   * ================================== */
  deleteIfExists(
    type: string,
    filename: string
  ): void {
    const filePath =
      this.getFilePath(
        type,
        filename
      );

    if (
      fs.existsSync(
        filePath
      )
    ) {
      fs.unlinkSync(
        filePath
      );
    }
  }

  /* ==================================
   * PUBLIC URL
   * ================================== */
  getPublicUrl(
    type: string,
    filename: string
  ): string {
    return `/uploads/population/${type}/${filename}`;
  }
}