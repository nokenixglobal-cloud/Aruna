//===========================================================================
// D:\aruna\apps\api\src\upload\company-documents\manpower-documents.service.ts
//===========================================================================

//===========================================================================
// manpower-documents.service.ts (FINAL FIX)
//===========================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ManpowerDocument } from './entities/manpower-document.entity';
import { Manpower } from '../../company-hrd/manpower/entities/manpower.entity';

@Injectable()
export class ManpowerDocumentsService {
  constructor(
    @InjectRepository(ManpowerDocument)
    private readonly repo: Repository<ManpowerDocument>,

    @InjectRepository(Manpower)
    private readonly manpowerRepo: Repository<Manpower>,
  ) {}

  async save(manpowerId: string, file: Express.Multer.File) {
    // ✅ Ambil manpower untuk mengetahui company pemiliknya
    const manpower = await this.manpowerRepo.findOne({
      where: { id: manpowerId },
      select: ['id', 'company_id'],
    });

    if (!manpower) {
      throw new NotFoundException('Manpower tidak ditemukan');
    }

    // ✅ WAJIB ikutkan company_id saat insert document
    const doc = this.repo.create({
      manpower_id: manpower.id,
      company_id: manpower.company_id,
      filename: file.originalname,
      file_path: file.path,   // ✅ FIX DI SINI
      mime: file.mimetype,
      size: file.size,
    });

    return await this.repo.save(doc);
  }
}