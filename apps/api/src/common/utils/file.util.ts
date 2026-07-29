//================================================
// D:\aruna\apps\api\src\common\utils\file.util.ts
//================================================

import * as fs from "fs";
import * as path from "path";

export function ensureDirectoryExist(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}
