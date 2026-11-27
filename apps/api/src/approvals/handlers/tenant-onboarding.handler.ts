//=============================================================
// apps\api\src\approvals\handlers\tenant-onboarding.handler.ts
//=============================================================
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from "@nestjs/common";
import { PoolClient } from "pg";

/** Domain actions for standard tenant requests. The request remains in its
 * own core table because it has tenant scope, not company scope. */
@Injectable()
export class TenantOnboardingHandler {
  async approve(client: PoolClient, requestId: string, approverId: string, note?: string) {
    const selected = await client.query(
      `SELECT * FROM core.tenant_onboarding_requests WHERE id=$1::uuid FOR UPDATE`,
      [requestId],
    );
    const request = selected.rows[0];
    if (!request) throw new NotFoundException("Pengajuan tenant tidak ditemukan.");
    if (request.status === "WAITING_VERIFICATION") {
      const settings = await client.query(
        `SELECT tenant_payment_expiry_days FROM system.onboarding_settings WHERE id=1 LIMIT 1`,
      );
      const expiryDays = Number(settings.rows[0]?.tenant_payment_expiry_days);
      if (!Number.isInteger(expiryDays) || expiryDays < 1) {
        throw new ConflictException("Atur batas waktu pembayaran onboarding Tenant sebelum menyetujui verifikasi.");
      }

      await client.query(
        `UPDATE core.tenant_onboarding_requests
         SET status='WAITING_PAYMENT', payment_deadline_at=NOW() + ($2::integer * INTERVAL '1 day'),
             reviewed_by=$3::uuid, reviewed_at=NOW(), rejection_reason=NULL, updated_at=NOW()
         WHERE id=$1::uuid AND status='WAITING_VERIFICATION'`,
        [requestId, expiryDays, approverId],
      );
      await client.query(
        `UPDATE core.users SET status_setup='waiting_payment', is_approved=FALSE, updated_at=NOW()
         WHERE id=$1::uuid`,
        [request.user_id],
      );
      return {
        tenant_id: null,
        status: "WAITING_PAYMENT",
        review_stage: "DOCUMENTS_APPROVED",
        payment_expiry_days: expiryDays,
        note: note ?? null,
      };
    }
    if (request.status !== "PENDING") throw new ConflictException("Pengajuan tenant sudah diproses.");
    if (!request.bidang_usaha_id) throw new ConflictException("Pengajuan ini belum memiliki bidang usaha. Minta pemohon memperbarui pengajuan sebelum disetujui.");
    const businessField = await client.query(
      `SELECT 1 FROM master.bidang_usaha WHERE id = $1::uuid AND is_active = TRUE LIMIT 1`,
      [request.bidang_usaha_id],
    );
    if (!businessField.rowCount) throw new ConflictException("Bidang usaha pengajuan sudah tidak aktif. Minta pemohon memilih bidang usaha yang aktif.");

    const slugInUse = await client.query(
      `SELECT 1 FROM core.tenants WHERE LOWER(slug)=$1 LIMIT 1`,
      [request.slug],
    );
    if (slugInUse.rowCount) throw new ConflictException("Slug toko sudah dipakai tenant lain. Tolak pengajuan dan minta pemohon menggantinya.");

    const tenantResult = await client.query(
      `WITH billing_cycle_input AS (
         SELECT $10::text AS billing_cycle
       )
       INSERT INTO core.tenants (
         nama, slug, description, alamat, provinsi_id, kabupaten_id, bidang_usaha_id,
         shipping_latitude, shipping_longitude, subscription_billing_cycle, subscription_amount, subscription_started_at, payment_due_at,
         is_identity_final, is_active, created_at, updated_at
       ) SELECT $1,$2,$3,$4,$5,$6,$7::uuid,$8,$9,billing_cycle_input.billing_cycle::varchar,$11,NOW(),
         CASE WHEN UPPER(billing_cycle_input.billing_cycle)='YEARLY' THEN NOW() + INTERVAL '1 year'
              WHEN UPPER(billing_cycle_input.billing_cycle)='MONTHLY' THEN NOW() + INTERVAL '1 month'
              ELSE NULL END,
         FALSE,TRUE,NOW(),NOW()
       FROM billing_cycle_input
       RETURNING id`,
      [request.store_name, request.slug, request.description, request.address, request.provinsi_id, request.kabupaten_id, request.bidang_usaha_id, request.latitude, request.longitude, request.billing_cycle, request.subscription_amount],
    );
    const tenantId = tenantResult.rows[0]?.id;
    if (!tenantId) throw new InternalServerErrorException("Tenant gagal dibuat.");

    await client.query(
      `INSERT INTO core.user_roles (user_id, role_id, tenant_id)
       SELECT $1::uuid, r.id, $2::uuid FROM core.roles r
       WHERE LOWER(r.name)='seller'
       ON CONFLICT DO NOTHING`,
      [request.user_id, tenantId],
    );
    const sellerRole = await client.query(
      `SELECT 1 FROM core.user_roles ur
       JOIN core.roles r ON r.id=ur.role_id
       WHERE ur.user_id=$1::uuid AND ur.tenant_id=$2::uuid AND LOWER(r.name)='seller' LIMIT 1`,
      [request.user_id, tenantId],
    );
    if (!sellerRole.rowCount) throw new InternalServerErrorException("Role SELLER belum tersedia.");

    await client.query(
      `UPDATE core.users
       SET tenant_id=$1::uuid, status_setup='approved', has_paid=TRUE,
           is_approved=TRUE, updated_at=NOW()
       WHERE id=$2::uuid`,
      [tenantId, request.user_id],
    );
    await client.query(
      `UPDATE core.tenant_onboarding_requests
       SET status='APPROVED', tenant_id=$2::uuid, reviewed_by=$3::uuid,
           reviewed_at=NOW(), payment_deadline_at=NULL,
           rejection_reason=NULL, updated_at=NOW()
       WHERE id=$1::uuid AND status='PENDING'`,
      [requestId, tenantId, approverId],
    );
    return { tenant_id: tenantId, note: note ?? null };
  }

  async reject(client: PoolClient, requestId: string, approverId: string, reason?: string) {
    const message = reason?.trim();
    if (!message) throw new BadRequestException("Alasan penolakan wajib diisi.");
    const current = await client.query(
      `SELECT id, user_id, status
       FROM core.tenant_onboarding_requests WHERE id=$1::uuid FOR UPDATE`,
      [requestId],
    );
    const request = current.rows[0];
    if (!request) throw new ConflictException("Pengajuan tidak ditemukan atau sudah diproses.");
    if (request.status === "WAITING_VERIFICATION") {
      await client.query(
        `UPDATE core.users SET status_setup='draft', is_approved=FALSE, updated_at=NOW() WHERE id=$1::uuid`,
        [request.user_id],
      );
    }
    const result = await client.query(
      `UPDATE core.tenant_onboarding_requests
       SET status='REJECTED', rejection_reason=$2, reviewed_by=$3::uuid,
           reviewed_at=NOW(), updated_at=NOW()
       WHERE id=$1::uuid AND status IN ('PENDING', 'WAITING_VERIFICATION')
       RETURNING id, status, rejection_reason`,
      [requestId, message, approverId],
    );
    if (!result.rowCount) throw new ConflictException("Pengajuan tidak ditemukan atau sudah diproses.");
    return result.rows[0];
  }
}
