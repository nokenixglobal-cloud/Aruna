//===========================================================================
// D:\aruna\apps\api\src\upload\company-documents\storage\manpower.storage.ts
//===========================================================================

import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';

export const manpowerStorage = diskStorage({
  destination: 'uploads/documents-manpower',
  filename: (_, file, cb) => {
    const ext = extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});
