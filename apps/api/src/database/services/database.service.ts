//===============================================================================
// D:\aruna\apps\api\src\modules\pengaturan\database\services\database.service.ts
//===============================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { exec } from 'child_process';
import { promisify } from 'util';
import { UpdateBackupSettingsDto, DeleteBackupDto } from '../dto/database.dto';
import * as fs from 'fs';
import * as path from 'path';

const execPromise = promisify(exec);

@Injectable()
export class DatabaseService {
  backupDir = './backups/db';

  // ===========================================================
  // 🔑 FIX UTAMA: POOL DENGAN KONFIGURASI JELAS
  // ===========================================================
  private readonly pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS, // ✅ SAMA DENGAN YANG LAIN
    database: process.env.DB_NAME || 'aruna_db',
  });

  constructor() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  // ===========================================================
  // ✅ GENERIC QUERY (UNTUK SEMUA REPOSITORY)
  // ===========================================================
  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const res = await this.pool.query(sql, params);
    return res.rows;
  }

  // ===========================================================
  // SETTINGS
  // ===========================================================
  async getSettings() {
    const res = await this.pool.query(
      `SELECT * FROM backup_settings ORDER BY id DESC LIMIT 1`,
    );

    if (res.rows.length === 0) {
      await this.pool.query(`
        INSERT INTO backup_settings 
        (auto_backup_enabled, frequency, retention_days)
        VALUES (false, 'daily', 30)
      `);
      return this.getSettings();
    }

    return res.rows[0];
  }

  async updateSettings(dto: UpdateBackupSettingsDto) {
    const current = await this.getSettings();

    const updated = await this.pool.query(
      `
      UPDATE backup_settings SET
        auto_backup_enabled = $1,
        frequency = $2,
        retention_days = $3,
        updated_by = $4,
        updated_at = now()
      WHERE id = $5
      RETURNING *
      `,
      [
        dto.auto_backup_enabled ?? current.auto_backup_enabled,
        dto.frequency ?? current.frequency,
        dto.retention_days ?? current.retention_days,
        dto.updated_by ?? current.updated_by,
        current.id,
      ],
    );

    return updated.rows[0];
  }

  // ===========================================================
  // BACKUP
  // ===========================================================
  async createBackup(user_id: string) {
    const timestamp = Date.now();
    const filename = `backup-${timestamp}.sql`;
    const filepath = path.join(this.backupDir, filename);

    const cmd = `pg_dump -U postgres ${process.env.DB_NAME || 'aruna_db'} > ${filepath}`;
    await execPromise(cmd);

    const stat = fs.statSync(filepath);

    const res = await this.pool.query(
      `
      INSERT INTO backup_logs
      (filename, filepath, size, created_by)
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [filename, filepath, stat.size, user_id],
    );

    return res.rows[0];
  }

  async listBackup() {
    const res = await this.pool.query(
      `SELECT * FROM backup_logs ORDER BY created_at DESC`,
    );
    return res.rows;
  }

  async deleteBackup(dto: DeleteBackupDto) {
    const res = await this.pool.query(
      `SELECT * FROM backup_logs WHERE id = $1`,
      [dto.id],
    );

    if (res.rows.length === 0) return { error: 'NOT_FOUND' };

    const log = res.rows[0];

    if (fs.existsSync(log.filepath)) {
      fs.unlinkSync(log.filepath);
    }

    await this.pool.query(
      `DELETE FROM backup_logs WHERE id = $1`,
      [dto.id],
    );

    return { deleted: true };
  }
}
