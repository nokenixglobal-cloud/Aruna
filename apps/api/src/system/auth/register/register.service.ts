//===============================================================
// apps\api\src\system\auth\register\register.service.ts
//===============================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import * as argon2 from 'argon2';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class RegisterService {
  constructor(private readonly em: EntityManager) {}

async register(dto: RegisterDto) {
  const { nama, email, no_hp, password } = dto;
  const legacyRole = 'buyer';

  const passwordHash = await argon2.hash(password);

  return await this.em.transaction(async (trx) => {

    // 1️⃣ CEK APAKAH EMAIL SUDAH ADA
    const existing = await trx.query(
      `
      SELECT id
      FROM core.users
      WHERE email = $1
      LIMIT 1
      `,
      [email],
    );

    // ==================================================
    // 🔥 USER SUDAH ADA → SIMPAN DATA REGISTRASI DAN PASSWORD
    // ==================================================
    if (existing.length) {

      await trx.query(
        `
        UPDATE core.users
        SET
          password_hash = $1,
          nama = COALESCE(NULLIF(BTRIM($3), ''), nama),
          no_hp = COALESCE(NULLIF(BTRIM($4), ''), no_hp),
          first_login = false,
          status_aktif = 1
        WHERE email = $2
        `,
        [passwordHash, email, nama, no_hp ?? null],
      );

      return {
        message: 'Password berhasil dibuat. Silakan login.',
      };
    }

    // ==================================================
    // 2️⃣ JIKA BELUM ADA → INSERT USER BARU
    // ==================================================
    const userRes = await trx.query(
      `
      INSERT INTO core.users
      (nama, email, no_hp, password_hash, role, status_setup,
       status_aktif, is_admin, is_approved, first_login)
      VALUES ($1,$2,$3,$4,$5,'pending',1,false,false,false)
      RETURNING id, nama, email
      `,
      [nama, email, no_hp, passwordHash, legacyRole],
    );

    const user = userRes[0];

    // 3️⃣ ASSIGN ROLE BUYER
    await trx.query(
      `
      INSERT INTO core.user_roles (user_id, role_id)
      VALUES (
        $1,
        (SELECT id FROM core.roles WHERE name = 'BUYER' LIMIT 1)
      )
      `,
      [user.id],
    );

    return {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: 'BUYER',
      status_setup: 'pending',
    };
  });
}
}
