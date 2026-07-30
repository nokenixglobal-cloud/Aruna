//=============================================================
// apps\api\src\upload\products-image\assembled-product-upload.controller.ts
//=============================================================

import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Query,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import * as fs from 'fs';
import { AuthGuard } from '@nestjs/passport';
import sharp from 'sharp';

import { AssembledProductsService } from '../../modules/assembled-products/services/assembled-products.service';

const IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
];

const uploadDir = join(
  process.cwd(),
  'uploads/products-assembled',
);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, {
    recursive: true,
  });
}

@UseGuards(AuthGuard('jwt-user'))
@Controller('upload')
export class AssembledProductUploadController {
  constructor(
    private readonly assembledService: AssembledProductsService,
  ) {}

  @Post('assembled-product-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (req, file, cb) => {
          const assembledProductId =
            req.query
              .assembledProductId as string;

          if (!assembledProductId) {
            return cb(
              new Error(
                'assembledProductId wajib',
              ),
              '',
            );
          }

          const filename = `assembled-${assembledProductId}-${Date.now()}${extname(
            file.originalname,
          )}`;

          cb(null, filename);
        },
      }),

      limits: {
        fileSize: 5 * 1024 * 1024,
      },

      fileFilter: (
        _req,
        file,
        cb,
      ) => {
        if (
          !IMAGE_TYPES.includes(
            file.mimetype,
          )
        ) {
          return cb(
            new BadRequestException(
              'Format file tidak diizinkan',
            ),
            false,
          );
        }

        cb(null, true);
      },
    }),
  )
  async upload(
    @UploadedFile()
    file: Express.Multer.File,

    @Query('assembledProductId')
    assembledProductId: string,

    @Req()
    req: any,
  ) {
    if (
      !file ||
      !assembledProductId
    ) {
      throw new BadRequestException(
        'File / assembledProductId tidak valid',
      );
    }

    // validasi file gambar asli
    try {
      await sharp(
        file.path,
      ).metadata();
    } catch {
      throw new BadRequestException(
        'File bukan gambar valid',
      );
    }

    const imagePath = `/uploads/products-assembled/${file.filename}`;

    const product =
      await this.assembledService.findEntityById(
        assembledProductId,
        req.user.tenant_id,
      );

    if (!product) {
      throw new BadRequestException(
        'Assembled product tidak ditemukan',
      );
    }

    const oldImage =
      product.image_url;

    // =====================================================
    // CREATE MODE:
    // jika belum ada image_url → set pertama kali
    //
    // EDIT MODE:
    // jika sudah ada image_url → replace ke file baru
    // =====================================================
    product.image_url =
      imagePath;

    await this.assembledService[
      'repo'
    ].save(product);

    // hapus file lama jika beda
    if (
      oldImage &&
      oldImage !== imagePath
    ) {
      const oldPath = join(
        process.cwd(),
        oldImage.replace(
          /^\//,
          '',
        ),
      );

      if (
        fs.existsSync(
          oldPath,
        )
      ) {
        try {
          fs.unlinkSync(
            oldPath,
          );
        } catch {}
      }
    }

    return {
      success: true,
      image_url:
        imagePath,
      replaced:
        !!oldImage,
    };
  }
}