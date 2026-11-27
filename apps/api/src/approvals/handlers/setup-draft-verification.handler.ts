import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';

/**
 * Pemeriksaan awal dokumen dan data Company Premium.
 * Handler ini hanya membuka atau mengembalikan tahap pengajuan;
 * pembuatan Company tetap dilakukan pada approval setup_draft setelah pembayaran.
 */
@Injectable()
export class SetupDraftVerificationHandler {
  async approve(client: PoolClient, draftId: string, approverId: string, note?: string) {
    const draftResult = await client.query(
      `SELECT d.id, d.user_id, d.status, u.status_setup
       FROM companies.setup_drafts d
       JOIN core.users u ON u.id = d.user_id
       WHERE d.id = $1::uuid
       FOR UPDATE OF d, u`,
      [draftId],
    );
    const draft = draftResult.rows[0];
    if (!draft || draft.status !== 'pending' || draft.status_setup !== 'waiting_verification') {
      throw new BadRequestException('Pengajuan verifikasi Company tidak ditemukan atau sudah diproses.');
    }

    const verificationResult = await client.query(
      `SELECT id
       FROM core.user_verifications
       WHERE user_id = $1::uuid AND status IN ('PENDING', 'APPROVED')
       ORDER BY submitted_at DESC, created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [draft.user_id],
    );
    const verification = verificationResult.rows[0];
    if (!verification) {
      throw new BadRequestException('Dokumen identitas yang menunggu pemeriksaan tidak ditemukan.');
    }

    const settingsResult = await client.query(
      `SELECT payment_expiry_days FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
    );
    const expiryDays = Number(settingsResult.rows[0]?.payment_expiry_days);
    if (!Number.isInteger(expiryDays) || expiryDays < 1) {
      throw new ConflictException('Atur batas waktu pembayaran onboarding di Konfigurasi Sistem sebelum menyetujui pengajuan.');
    }

    await client.query(
      `UPDATE companies.setup_drafts
       SET payment_deadline_at = NOW() + ($2::integer * INTERVAL '1 day'), updated_at = NOW()
       WHERE id = $1::uuid`,
      [draftId, expiryDays],
    );
    await client.query(
      `UPDATE core.user_verifications
       SET status = 'APPROVED', rejection_reason = NULL, reviewed_by = $2::uuid,
           reviewed_at = NOW(), updated_at = NOW()
       WHERE id = $1::uuid`,
      [verification.id, approverId],
    );
    await client.query(
      `UPDATE core.users SET status_setup = 'ready_for_payment', updated_at = NOW()
       WHERE id = $1::uuid`,
      [draft.user_id],
    );

    return {
      setup_user_id: draft.user_id,
      draft_id: draftId,
      status_setup: 'ready_for_payment',
      payment_expiry_days: expiryDays,
      reviewed_by: approverId,
      note: note ?? null,
    };
  }

  async reject(client: PoolClient, draftId: string, approverId: string, reason?: string) {
    const rejectionReason = String(reason ?? '').trim();
    if (!rejectionReason) {
      throw new BadRequestException('Alasan penolakan wajib diisi agar pemohon dapat memperbaiki pengajuan.');
    }

    const draftResult = await client.query(
      `SELECT d.id, d.user_id, d.status, u.status_setup
       FROM companies.setup_drafts d
       JOIN core.users u ON u.id = d.user_id
       WHERE d.id = $1::uuid
       FOR UPDATE OF d, u`,
      [draftId],
    );
    const draft = draftResult.rows[0];
    if (!draft || draft.status !== 'pending' || draft.status_setup !== 'waiting_verification') {
      throw new BadRequestException('Pengajuan verifikasi Company tidak ditemukan atau sudah diproses.');
    }

    const verificationResult = await client.query(
      `SELECT id
       FROM core.user_verifications
       WHERE user_id = $1::uuid AND status IN ('PENDING', 'APPROVED')
       ORDER BY submitted_at DESC, created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [draft.user_id],
    );
    const verification = verificationResult.rows[0];
    if (!verification) {
      throw new BadRequestException('Dokumen identitas yang menunggu pemeriksaan tidak ditemukan.');
    }

    await client.query(
      `UPDATE core.user_verifications
       SET status = 'REJECTED', rejection_reason = $2, reviewed_by = $3::uuid,
           reviewed_at = NOW(), updated_at = NOW()
       WHERE id = $1::uuid`,
      [verification.id, rejectionReason, approverId],
    );
    // Draft dan data yang diajukan sengaja dipertahankan supaya pemohon dapat
    // memperbaiki dokumen/data lalu mengirim pengajuan verifikasi kembali.
    await client.query(
      `UPDATE core.users SET status_setup = 'draft', updated_at = NOW()
       WHERE id = $1::uuid`,
      [draft.user_id],
    );

    return {
      setup_user_id: draft.user_id,
      draft_id: draftId,
      status_setup: 'draft',
      rejected_by: approverId,
      note: rejectionReason,
    };
  }
}
