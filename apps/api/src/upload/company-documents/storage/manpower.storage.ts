//===========================================================================
// apps\api\src\upload\company-documents\storage\manpower.storage.ts
//===========================================================================

import { memoryStorage } from 'multer';

// Keep uploads in memory until the service writes them directly to S3.
export const manpowerStorage = memoryStorage();
