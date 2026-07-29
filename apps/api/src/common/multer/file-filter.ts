//===================================================
// D:\aruna\apps\api\src\common\multer\file-filter.ts
//===================================================


import { BadRequestException } from "@nestjs/common";

export const documentFileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: Function,
) => {
  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ];

  if (!allowed.includes(file.mimetype)) {
    return cb(
      new BadRequestException("File type not allowed"),
      false,
    );
  }
  cb(null, true);
};
