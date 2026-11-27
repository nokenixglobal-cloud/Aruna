import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { Pool, PoolClient } from 'pg';

export type PasswordLinkPurpose =
  | 'first_login'
  | 'forgot_password';

@Injectable()
export class PasswordLinkService {
  constructor(
    @Inject('PG_POOL')
    private readonly pool: Pool,
  ) {}

  async createAndSend(
    userId: string,
    email: string,
    name: string,
    purpose: PasswordLinkPurpose,
  ) {
    if (!email?.trim()) {
      throw new Error('Email karyawan belum tersedia.');
    }
    const client = await this.pool.connect();
    let token: string;
    try {
      await client.query('BEGIN');
      token = await this.createToken(client, userId, purpose);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    return this.sendLink(email, name, token, purpose);
  }

  async createToken(
    client: PoolClient,
    userId: string,
    purpose: PasswordLinkPurpose,
  ) {
    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');
    const expiresIn = purpose === 'first_login' ? '24 hours' : '1 hour';

    await client.query(
      `
      UPDATE core.password_reset_tokens
      SET used_at = NOW()
      WHERE user_id = $1
        AND purpose = $2
        AND used_at IS NULL
      `,
      [userId, purpose],
    );

    await client.query(
      `
      INSERT INTO core.password_reset_tokens
        (user_id, token_hash, purpose, expires_at)
      VALUES
        ($1, $2, $3, NOW() + $4::interval)
      `,
      [userId, tokenHash, purpose, expiresIn],
    );

    return token;
  }

  async sendLink(
    email: string,
    name: string,
    token: string,
    purpose: PasswordLinkPurpose,
  ) {
    const webUrl = (
      process.env.WEB_APP_URL ||
      process.env.NEXT_PUBLIC_WEB_URL ||
      'http://localhost:3000'
    ).replace(/\/$/, '');
    const link = `${webUrl}/set-password?token=${encodeURIComponent(token)}`;
    const isFirstLogin = purpose === 'first_login';
    const subject = isFirstLogin
      ? 'Aktifkan akun Aruna Anda'
      : 'Tautan untuk mengatur ulang password Aruna';
    const heading = isFirstLogin
      ? 'Akun Aruna Anda siap diaktifkan'
      : 'Permintaan atur ulang password';
    const action = isFirstLogin
      ? 'Buat password untuk mulai menggunakan akun Anda.'
      : 'Gunakan tautan berikut untuk membuat password baru.';

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
      if (process.env.NODE_ENV !== 'production') {
        console.info(`[PASSWORD LINK] ${email}: ${link}`);
        return { delivered: false, developmentLink: link };
      }
      throw new Error('RESEND_API_KEY dan EMAIL_FROM wajib dikonfigurasi untuk mengirim email.');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033">
            <h2>${heading}</h2>
            <p>Halo ${escapeHtml(name || 'Karyawan')},</p>
            <p>${action}</p>
            <p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px">Atur password</a></p>
            <p>Tautan berlaku ${isFirstLogin ? '24 jam' : '1 jam'} dan hanya dapat digunakan sekali.</p>
            <p>Jika Anda tidak meminta ini, abaikan email ini.</p>
          </div>
        `,
        text: `Halo ${name || 'Karyawan'}, ${action} Buka: ${link}. Tautan berlaku ${isFirstLogin ? '24 jam' : '1 jam'} dan hanya dapat digunakan sekali.`,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`Pengiriman email gagal (${response.status}): ${detail}`);
    }

    return { delivered: true };
  }
}

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}
