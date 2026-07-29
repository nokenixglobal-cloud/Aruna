//=======================================================
// D:\aruna\apps\api\src\common\multer\template.multer.ts
//=======================================================

import { diskStorage } from "multer";
import * as path from "path";
import { ensureDirectoryExist } from "../utils/file.util";

export const templateStorage = diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), "uploads/system/templates");
    ensureDirectoryExist(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safe}`);
  },
});
