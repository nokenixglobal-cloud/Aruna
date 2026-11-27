//==========================================================================
//apps\api\src\system\onboarding\create-tenants\tenant-onboarding.service.ts
//==========================================================================

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { Inject } from "@nestjs/common";
import { Pool } from "pg";
import { CreateTenantDto } from "./dto/create-tenant.dto";
import { S3ObjectStorageService } from "../../../upload/s3-object-storage.service";

type TenantApplication = CreateTenantDto & {
  ktp_photo_url: string;
  selfie_photo_url: string;
  billing_cycle?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

type TenantPaymentSnapshot = {
  billingCycle: "MONTHLY" | "YEARLY";
  baseAmount: number;
  amount: number;
  systemCompanyId: string;
  pricingData: Record<string, any>;
};

@Injectable()
export class TenantOnboardingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TenantOnboardingService.name);
  private retentionCleanupTimer?: NodeJS.Timeout;

  constructor(
    @Inject("PG_POOL") private readonly pool: Pool,
    private readonly s3Storage: S3ObjectStorageService,
  ) {}

  onModuleInit() {
    // Run once at startup, then once per day. The DB lock prevents duplicate
    // cleanup when multiple API instances start at the same time.
    void this.cleanupExpiredRejectedApplications();
    this.retentionCleanupTimer = setInterval(
      () => void this.cleanupExpiredRejectedApplications(),
      24 * 60 * 60 * 1000,
    );
    this.retentionCleanupTimer.unref?.();
  }

  onModuleDestroy() {
    if (this.retentionCleanupTimer) clearInterval(this.retentionCleanupTimer);
  }

  private async cleanupExpiredRejectedApplications() {
    let client: Awaited<ReturnType<Pool["connect"]>> | null = null;
    let removedCount = 0;

    try {
      client = await this.pool.connect();
      await client.query("BEGIN");
      const expired = await client.query(
        `SELECT id, user_id, ktp_photo_url, selfie_photo_url
         FROM core.tenant_onboarding_requests
         WHERE status = 'REJECTED'
           AND COALESCE(reviewed_at, submitted_at) <= NOW() - INTERVAL '90 days'
         ORDER BY COALESCE(reviewed_at, submitted_at) ASC
         LIMIT 50
         FOR UPDATE SKIP LOCKED`,
      );

      for (const application of expired.rows) {
        for (const photoUrl of [application.ktp_photo_url, application.selfie_photo_url]) {
          const reference = await client.query(
            `SELECT EXISTS (
               SELECT 1 FROM core.user_verifications
               WHERE ktp_photo_url = $1 OR selfie_photo_url = $1
               UNION ALL
               SELECT 1 FROM core.tenant_onboarding_requests
               WHERE id <> $2::uuid AND (ktp_photo_url = $1 OR selfie_photo_url = $1)
             ) AS is_referenced`,
            [photoUrl, application.id],
          );

          // Verification images can also be used by the separate account
          // verification flow. Keep those files while another record refers to them.
          if (!reference.rows[0]?.is_referenced) {
            await this.removeVerificationUpload(photoUrl, application.user_id);
          }
        }

        await client.query(
          `DELETE FROM core.tenant_onboarding_requests
           WHERE id = $1::uuid AND status = 'REJECTED'`,
          [application.id],
        );
        removedCount += 1;
      }

      await client.query("COMMIT");
      if (removedCount > 0) {
        this.logger.log(`Removed ${removedCount} rejected tenant application(s) past the 90-day retention period.`);
      }
    } catch (error) {
      if (client) await client.query("ROLLBACK").catch(() => undefined);
      this.logger.error("Rejected tenant application retention cleanup failed.", error instanceof Error ? error.stack : String(error));
    } finally {
      client?.release();
    }
  }

  private async removeVerificationUpload(photoUrl: string, userId: string) {
    const expectedPrefix = `/uploads/verification/${userId}/`;
    if (typeof photoUrl !== "string" || !photoUrl.startsWith(expectedPrefix)) {
      throw new Error("Refusing to remove a verification file outside its owner directory.");
    }

    const filename = photoUrl.slice(expectedPrefix.length);
    if (!filename || filename === "." || filename === ".." || /[\\/]/.test(filename)) {
      throw new Error("Refusing to remove an invalid verification filename.");
    }

    await this.s3Storage.delete(`verification/${userId}/${filename}`);
  }

  async submit(
    userId: string,
    dto: TenantApplication,
    payment?: TenantPaymentSnapshot,
  ) {
    const eligibility = await this.pool.query(
      `SELECT u.company_id, u.tenant_id,
              EXISTS (
                SELECT 1
                FROM core.user_roles ur
                JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
                JOIN core.role_scopes rs ON rs.id = r.scope_id AND rs.is_active = TRUE
                WHERE ur.user_id = u.id
                  AND UPPER(TRIM(r.name)) = 'BUYER'
                  AND UPPER(TRIM(rs.code)) = 'PUBLIC'
              ) AS has_public_scope,
              EXISTS (
                SELECT 1
                FROM core.user_roles ur
                LEFT JOIN core.roles r ON r.id = ur.role_id AND r.is_active = TRUE
                LEFT JOIN core.role_scopes global_scope ON global_scope.id = r.scope_id AND global_scope.is_active = TRUE
                LEFT JOIN core.company_roles cr ON cr.id = ur.company_role_id AND cr.is_active = TRUE
                LEFT JOIN core.role_scopes company_scope ON company_scope.id = cr.scope_id AND company_scope.is_active = TRUE
                WHERE ur.user_id = u.id
                  AND (
                    ur.tenant_id IS NOT NULL
                    OR UPPER(TRIM(global_scope.code)) IN ('COMPANY', 'TENANT', 'SYSTEM')
                    OR UPPER(TRIM(company_scope.code)) IN ('COMPANY', 'TENANT', 'SYSTEM')
                  )
              ) AS has_restricted_scope
       FROM core.users u
       WHERE u.id = $1::uuid
       LIMIT 1`,
      [userId],
    );
    const account = eligibility.rows[0];
    if (!account) throw new BadRequestException("Akun pengguna tidak ditemukan.");
    if (account.company_id || account.tenant_id || account.has_restricted_scope) {
      throw new ForbiddenException("Akun yang sudah terikat ke Company atau Tenant tidak dapat mengajukan pembukaan toko.");
    }
    if (!account.has_public_scope) {
      throw new ForbiddenException("Akun harus memiliki akses publik (BUYER) untuk mengajukan pembukaan toko.");
    }

    const name = dto.name?.trim();
    const slug = dto.slug?.trim().toLowerCase();
    const address = dto.address?.trim();
    const provinceId = dto.provinsi_id?.trim();
    const regencyId = dto.kabupaten_id?.trim();
    const businessFieldId = dto.bidang_usaha_id?.trim();
    const latitude = dto.latitude == null ? NaN : Number(dto.latitude);
    const longitude = dto.longitude == null ? NaN : Number(dto.longitude);

    if (!name || name.length < 3) throw new BadRequestException("Nama toko minimal 3 karakter.");
    if (!slug || slug.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new BadRequestException("Identitas toko minimal 3 karakter dan hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
    }
    if (!address || address.length < 3 || !provinceId || !regencyId) {
      throw new BadRequestException("Alamat, provinsi, dan kabupaten/kota wajib diisi.");
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new BadRequestException("Tentukan titik lokasi toko pada peta sebelum mengirim pengajuan.");
    }
    if (!businessFieldId) throw new BadRequestException("Pilih satu bidang usaha untuk toko Anda.");
    const businessField = await this.pool.query(
      `SELECT id, nama FROM master.bidang_usaha WHERE id = $1::uuid AND is_active = TRUE LIMIT 1`,
      [businessFieldId],
    );
    if (!businessField.rowCount) throw new BadRequestException("Bidang usaha tidak ditemukan atau sudah tidak aktif.");

    const identity = await this.pool.query(
      `SELECT COALESCE(NULLIF(BTRIM(p.full_name), ''), u.nama) AS full_name,
              COALESCE(NULLIF(BTRIM(p.phone), ''), u.no_hp) AS phone,
              p.nik, TO_CHAR(p.tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
              COALESCE(NULLIF(BTRIM(p.address), ''), primary_address.address_line) AS address
       FROM core.users u
       LEFT JOIN core.user_profiles p ON p.user_id = u.id
       LEFT JOIN LATERAL (
         SELECT address_line FROM core.user_addresses
         WHERE user_id = u.id AND is_active = TRUE
         ORDER BY is_primary DESC, created_at DESC LIMIT 1
       ) primary_address ON TRUE
       WHERE u.id = $1::uuid LIMIT 1`,
      [userId],
    );
    const profile = identity.rows[0];
    if (!profile?.full_name?.trim() || String(profile.phone || "").replace(/\D/g, "").length < 6 || !/^\d{16}$/.test(profile.nik?.trim() || "") || !profile.tanggal_lahir || !profile.address?.trim()) {
      throw new BadRequestException("Lengkapi nama, nomor HP, NIK, tanggal lahir, dan alamat pada Biodata Pribadi sebelum mengajukan toko.");
    }

    const uploadPrefix = `/uploads/verification/${userId}/`;
    for (const url of [dto.ktp_photo_url, dto.selfie_photo_url]) {
      if (typeof url !== "string" || !url.startsWith(uploadPrefix)) {
        throw new BadRequestException("Unggah foto KTP dan selfie melalui halaman verifikasi terlebih dahulu.");
      }
    }

    const targetStatus = payment ? "WAITING_PAYMENT" : "WAITING_VERIFICATION";
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const slugInUse = await client.query(
        `SELECT 1 FROM core.tenants WHERE LOWER(slug) = $1 LIMIT 1`, [slug],
      );
      if (slugInUse.rowCount) throw new ConflictException("Identitas toko sudah digunakan.");

      const existing = await client.query(
        `SELECT id, status, payment_deadline_at FROM core.tenant_onboarding_requests WHERE user_id = $1::uuid FOR UPDATE`,
        [userId],
      );
      if (existing.rows[0]?.status === "PENDING") {
        throw new ConflictException("Pengajuan toko Anda sedang menunggu persetujuan.");
      }
      if (existing.rows[0]?.status === "WAITING_VERIFICATION" && !payment) {
        throw new ConflictException("Dokumen toko Anda sedang ditinjau. Tunggu hasil verifikasi sebelum mengirim ulang.");
      }
      if (existing.rows[0]?.status === "WAITING_PAYMENT" && !payment) {
        throw new ConflictException("Pengajuan toko Anda sedang menunggu pembayaran. Lanjutkan pembayaran untuk mengirimnya ke review.");
      }
      if (existing.rows[0]?.status === "APPROVED") throw new ConflictException("Pengajuan toko Anda sudah disetujui.");

      let paymentDeadlineAt: Date | string | null = null;
      if (payment) {
        const expirySettings = await client.query(
          `SELECT tenant_payment_expiry_days FROM system.onboarding_settings WHERE id = 1 LIMIT 1`,
        );
        const expiryDays = Number(expirySettings.rows[0]?.tenant_payment_expiry_days);
        if (!Number.isInteger(expiryDays) || expiryDays < 1) {
          throw new ConflictException("Batas pembayaran onboarding Tenant belum diatur oleh Super Admin.");
        }

        const existingDeadline = existing.rows[0]?.payment_deadline_at;
        const deadlineTimestamp = existingDeadline ? new Date(existingDeadline).getTime() : 0;
        if (existing.rows[0]?.status === "WAITING_PAYMENT" && deadlineTimestamp > Date.now()) {
          // Opening the payment page again must not extend the original deadline.
          paymentDeadlineAt = existingDeadline;
        } else {
          if (existing.rows[0]?.status === "WAITING_PAYMENT" && existingDeadline) {
            const expiredInvoices = await client.query(
              `SELECT id FROM system.system_invoices
               WHERE user_id=$1::uuid AND status='unpaid' FOR UPDATE`,
              [userId],
            );
            const expiredInvoiceIds = expiredInvoices.rows.map((row: { id: string }) => row.id);
            if (expiredInvoiceIds.length) {
              await client.query(
                `UPDATE system.system_transactions SET status='failed'
                 WHERE invoice_id = ANY($1::uuid[]) AND status='unpaid'`,
                [expiredInvoiceIds],
              );
              await client.query(
                `UPDATE system.system_invoices SET status='failed'
                 WHERE id = ANY($1::uuid[]) AND status='unpaid'`,
                [expiredInvoiceIds],
              );
            }
          }
          const deadlineResult = await client.query(
            `SELECT NOW() + ($1::integer * INTERVAL '1 day') AS deadline`,
            [expiryDays],
          );
          paymentDeadlineAt = deadlineResult.rows[0].deadline;
        }
      }

      const values = [
        userId, name, slug, dto.description?.trim() || "", address, provinceId, regencyId, businessFieldId,
        profile.full_name.trim(), profile.nik.trim(), profile.tanggal_lahir, profile.address.trim(),
        dto.ktp_photo_url, dto.selfie_photo_url, latitude, longitude,
      ];
      let result;
      if (existing.rows[0]) {
        result = await client.query(
          `UPDATE core.tenant_onboarding_requests SET
             store_name=$2, slug=$3, description=$4, address=$5, provinsi_id=$6, kabupaten_id=$7, bidang_usaha_id=$8,
             full_name=$9, nik=$10, birth_date=$11::date, identity_address=$12,
             ktp_photo_url=$13, selfie_photo_url=$14, latitude=$15, longitude=$16, status=$17::varchar,
             billing_cycle=$18, subscription_amount=$19, rejection_reason=NULL,
             payment_deadline_at=$20,
             reviewed_by=CASE WHEN $17::varchar='WAITING_VERIFICATION' THEN NULL ELSE reviewed_by END,
             reviewed_at=CASE WHEN $17::varchar='WAITING_VERIFICATION' THEN NULL ELSE reviewed_at END,
             submitted_at=NOW(), updated_at=NOW()
           WHERE user_id=$1::uuid RETURNING id, status, submitted_at, payment_deadline_at`,
          [...values, targetStatus, payment?.billingCycle ?? dto.billing_cycle?.toUpperCase() ?? null, payment?.amount ?? null, paymentDeadlineAt],
        );
      } else {
        result = await client.query(
          `INSERT INTO core.tenant_onboarding_requests (
             user_id, store_name, slug, description, address, provinsi_id, kabupaten_id, bidang_usaha_id,
             full_name, nik, birth_date, identity_address, ktp_photo_url, selfie_photo_url, latitude, longitude, status,
             billing_cycle, subscription_amount, payment_deadline_at
           ) VALUES ($1::uuid,$2,$3,$4,$5,$6,$7,$8::uuid,$9,$10,$11::date,$12,$13,$14,$15,$16,$17,$18,$19,$20)
           RETURNING id, status, submitted_at, payment_deadline_at`,
          [...values, targetStatus, payment?.billingCycle ?? dto.billing_cycle?.toUpperCase() ?? null, payment?.amount ?? null, paymentDeadlineAt],
        );
      }

      if (payment) {
        const unpaidInvoice = await client.query(
          `SELECT id, invoice_no FROM system.system_invoices
           WHERE user_id=$1::uuid AND status='unpaid'
           ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
          [userId],
        );
        let invoice: { id: string; invoice_no: string } | undefined;
        if (unpaidInvoice.rows[0]) {
          const updatedInvoice = await client.query(
            `UPDATE system.system_invoices SET amount=$2, company_id=NULL,
               source_type='TENANT_ONBOARDING', payment_deadline_at=$3::timestamptz
             WHERE id=$1::uuid RETURNING id, invoice_no`,
            [unpaidInvoice.rows[0].id, payment.amount, paymentDeadlineAt],
          );
          invoice = updatedInvoice.rows[0];
        } else {
          const insertedInvoice = await client.query(
            `INSERT INTO system.system_invoices
               (invoice_no, user_id, company_id, amount, status, source_type, payment_deadline_at, created_at)
             VALUES ($1,$2::uuid,NULL,$3,'unpaid','TENANT_ONBOARDING',$4::timestamptz,NOW()) RETURNING id, invoice_no`,
            [`INV-${Date.now()}`, userId, payment.amount, paymentDeadlineAt],
          );
          invoice = insertedInvoice.rows[0];
        }
        if (!invoice?.id || !invoice?.invoice_no) {
          throw new BadRequestException("Invoice onboarding Tenant gagal disiapkan.");
        }

        const payerResult = await client.query(`SELECT email FROM core.users WHERE id=$1::uuid LIMIT 1`, [userId]);
        const regionResult = await client.query(
          `SELECT prov.name AS provinsi_name, kab.name AS kabupaten_name
           FROM wilayah.provinsi prov
           LEFT JOIN wilayah.kabupaten kab ON kab.id::text=$2
           WHERE prov.id::text=$1 LIMIT 1`,
          [provinceId, regencyId],
        );
        const issuerResult = await client.query(
          `SELECT sc.name, sc.code, sc.alamat, sc.telepon, sc.email, sc.website,
                  prov.name AS provinsi_name, kab.name AS kabupaten_name
           FROM system.system_company sc
           LEFT JOIN wilayah.provinsi prov ON prov.id = sc.provinsi_id
           LEFT JOIN wilayah.kabupaten kab ON kab.id = sc.kabupaten_id
           WHERE sc.id=$1::uuid LIMIT 1`,
          [payment.systemCompanyId],
        );
        const issuer = issuerResult.rows[0];
        if (!issuer) throw new BadRequestException("Identitas penerbit invoice system tidak ditemukan.");

        const tenantData = {
          store_name: name,
          slug,
          description: dto.description?.trim() || "",
          address,
          provinsi_id: provinceId,
          provinsi_name: regionResult.rows[0]?.provinsi_name ?? null,
          kabupaten_id: regencyId,
          kabupaten_name: regionResult.rows[0]?.kabupaten_name ?? null,
          bidang_usaha_id: businessFieldId,
          bidang_usaha_name: businessField.rows[0].nama,
          billing_cycle: payment.billingCycle,
        };
        await client.query(
          `INSERT INTO system.onboarding_invoice_snapshots (
             invoice_id, system_company_id, invoice_no, source_type, payer_name, payer_email,
             company_data, tenant_data, unit_usaha_data, pricing_data, issuer_data,
             subtotal, tax_amount, total, paid_at
           ) VALUES (
             $1::uuid, $2::uuid, $3, 'TENANT_ONBOARDING', $4, $5,
             '{}'::jsonb, $6::jsonb, '{}'::jsonb, $7::jsonb, $8::jsonb,
             $9::numeric, $10::numeric, $11::numeric, NULL
           )
           ON CONFLICT (invoice_id) DO UPDATE SET
             system_company_id=EXCLUDED.system_company_id,
             invoice_no=EXCLUDED.invoice_no,
             source_type=EXCLUDED.source_type,
             payer_name=EXCLUDED.payer_name,
             payer_email=EXCLUDED.payer_email,
             tenant_data=EXCLUDED.tenant_data,
             pricing_data=EXCLUDED.pricing_data,
             issuer_data=EXCLUDED.issuer_data,
             subtotal=EXCLUDED.subtotal,
             tax_amount=EXCLUDED.tax_amount,
             total=EXCLUDED.total,
             paid_at=NULL`,
          [
            invoice.id,
            payment.systemCompanyId,
            invoice.invoice_no,
            name,
            payerResult.rows[0]?.email ?? null,
            JSON.stringify(tenantData),
            JSON.stringify(payment.pricingData),
            JSON.stringify({
              name: issuer.name, code: issuer.code, address: issuer.alamat,
              phone: issuer.telepon, email: issuer.email, website: issuer.website,
              provinsi_name: issuer.provinsi_name, kabupaten_name: issuer.kabupaten_name,
            }),
            payment.baseAmount,
            Number(payment.pricingData.tax_amount ?? 0),
            payment.amount,
          ],
        );
        await client.query(
          `UPDATE core.users SET deposit_amount=$2, status_setup='waiting_payment',
             has_paid=FALSE, is_approved=FALSE, updated_at=NOW()
           WHERE id=$1::uuid`,
          [userId, payment.amount],
        );
      } else {
        await client.query(
          `UPDATE core.users SET status_setup='waiting_verification',
             has_paid=FALSE, is_approved=FALSE, updated_at=NOW()
           WHERE id=$1::uuid`,
          [userId],
        );
      }
      await client.query("COMMIT");
      return {
        success: true,
        application: result.rows[0],
        ...(payment ? {
          amount: payment.amount,
          subtotal: payment.baseAmount,
          tax_amount: Number(payment.pricingData.tax_amount ?? 0),
          taxes: payment.pricingData.taxes ?? [],
          billing_cycle: payment.billingCycle,
          status_setup: "waiting_payment",
        } : {}),
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async preparePayment(userId: string, dto: TenantApplication & { billing_cycle?: string }) {
    const applicationResult = await this.pool.query(
      `SELECT store_name, slug, description, address, provinsi_id, kabupaten_id,
              bidang_usaha_id, full_name, nik, birth_date, identity_address,
              ktp_photo_url, selfie_photo_url, latitude, longitude, billing_cycle, status,
              reviewed_by, reviewed_at
       FROM core.tenant_onboarding_requests
       WHERE user_id=$1::uuid
       LIMIT 1`,
      [userId],
    );
    const application = applicationResult.rows[0];
    if (!application || application.status !== "WAITING_PAYMENT" || !application.reviewed_by || !application.reviewed_at) {
      throw new ConflictException("Pembayaran baru dapat dilakukan setelah dokumen tenant disetujui Super Admin.");
    }

    // Use the reviewed application from the database. Checkout payload values
    // must not be able to change store details after document approval.
    const approvedApplication: TenantApplication & { billing_cycle: string } = {
      name: application.store_name,
      slug: application.slug,
      description: application.description,
      address: application.address,
      provinsi_id: application.provinsi_id,
      kabupaten_id: application.kabupaten_id,
      bidang_usaha_id: application.bidang_usaha_id,
      ktp_photo_url: application.ktp_photo_url,
      selfie_photo_url: application.selfie_photo_url,
      latitude: application.latitude,
      longitude: application.longitude,
      billing_cycle: String(application.billing_cycle || "").toUpperCase(),
    };

    const billingCycle = approvedApplication.billing_cycle;
    if (billingCycle !== "MONTHLY" && billingCycle !== "YEARLY") {
      throw new BadRequestException("Pilih periode pembayaran bulanan atau tahunan.");
    }
    const pricing = await this.pool.query(
      `SELECT p.final_price, p.price, b.nama AS bidang_usaha_name
       FROM master.pricing_bidang_usaha p
       JOIN master.bidang_usaha b ON b.id = p.bidang_usaha_id
       WHERE p.bidang_usaha_id=$1::uuid AND p.billing_cycle=$2 AND p.is_active=TRUE AND b.is_active=TRUE
       ORDER BY p.created_at DESC LIMIT 1`,
      [approvedApplication.bidang_usaha_id, billingCycle],
    );
    if (!pricing.rows[0]) throw new BadRequestException("Harga bidang usaha untuk periode yang dipilih tidak tersedia.");
    const baseAmount = Number(pricing.rows[0].final_price ?? pricing.rows[0].price);
    if (!Number.isFinite(baseAmount) || baseAmount <= 0) throw new BadRequestException("Nominal pembayaran bidang usaha tidak valid.");

    const systemCompanyResult = await this.pool.query(
      `SELECT id FROM system.system_company WHERE is_active=TRUE ORDER BY created_at ASC LIMIT 1`,
    );
    const systemCompanyId = systemCompanyResult.rows[0]?.id;
    if (!systemCompanyId) throw new BadRequestException("Identitas system untuk invoice belum tersedia.");

    const taxResult = await this.pool.query(
      `SELECT id, code, category, type, name, rate
       FROM system.tax_types
       WHERE system_company_id=$1::uuid AND is_active=TRUE AND category='PPN'
       ORDER BY name ASC`,
      [systemCompanyId],
    );
    const taxes = taxResult.rows.map((tax) => ({
      id: String(tax.id),
      code: String(tax.code ?? "PPN"),
      category: String(tax.category ?? "PPN"),
      type: String(tax.type ?? ""),
      name: String(tax.name ?? "PPN"),
      rate: Number(tax.rate ?? 0),
      amount: Math.round(baseAmount * Number(tax.rate ?? 0) / 100),
      tax_base: baseAmount,
    }));
    const taxAmount = taxes.reduce((sum, tax) => sum + tax.amount, 0);
    const amount = baseAmount + taxAmount;
    const pricingData = {
      billing_period: billingCycle === "YEARLY" ? "yearly" : "monthly",
      company_type: null,
      company_type_subtotal: 0,
      detail: [{ id: approvedApplication.bidang_usaha_id, nama: pricing.rows[0].bidang_usaha_name, unitCount: 1, price_per_unit: baseAmount, subtotal: baseAmount }],
      addons: [],
      subtotal: baseAmount,
      taxes,
      tax_amount: taxAmount,
      total: amount,
    };
    return this.submit(userId, approvedApplication, { billingCycle, baseAmount, amount, systemCompanyId, pricingData });
  }

  async submitForVerification(userId: string, dto: TenantApplication & { billing_cycle?: string }) {
    const billingCycle = String(dto.billing_cycle || "").toUpperCase();
    if (billingCycle !== "MONTHLY" && billingCycle !== "YEARLY") {
      throw new BadRequestException("Pilih periode pembayaran bulanan atau tahunan sebelum mengirim dokumen.");
    }
    return this.submit(userId, dto);
  }

  async mine(userId: string) {
    const result = await this.pool.query(
      `SELECT r.id, r.store_name, r.slug, r.description, r.address, r.latitude, r.longitude, r.bidang_usaha_id,
              r.billing_cycle, r.subscription_amount,
              bu.nama AS bidang_usaha_name, r.provinsi_id,
              p.name AS provinsi_name, r.kabupaten_id, k.name AS kabupaten_name,
              r.ktp_photo_url, r.selfie_photo_url, r.status, r.rejection_reason, r.payment_deadline_at,
              r.tenant_id, r.submitted_at, r.reviewed_at
       FROM core.tenant_onboarding_requests r
       LEFT JOIN master.bidang_usaha bu ON bu.id = r.bidang_usaha_id
       LEFT JOIN wilayah.provinsi p ON p.id::text = r.provinsi_id
       LEFT JOIN wilayah.kabupaten k ON k.id::text = r.kabupaten_id
       WHERE r.user_id=$1::uuid LIMIT 1`, [userId],
    );
    return { application: result.rows[0] ?? null };
  }

  async list(status = "PENDING", admin: any = null) {
    const normalized = status.toUpperCase();
    if (!["WAITING_VERIFICATION", "PENDING", "APPROVED", "REJECTED", "ALL"].includes(normalized)) throw new BadRequestException("Filter status tidak valid.");
    const isSuperAdmin = admin?.isSuperAdmin === true;
    const scopeLevel = String(admin?.admin_scope_level ?? "").toUpperCase();
    const provinceId = String(admin?.admin_province_id ?? "");
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "");
    const result = await this.pool.query(
      `SELECT r.id, r.user_id, r.store_name, r.slug, r.description, r.address, r.latitude, r.longitude,
              r.bidang_usaha_id, bu.nama AS bidang_usaha_name,
              r.provinsi_id, p.name AS provinsi_name, r.kabupaten_id, k.name AS kabupaten_name,
              r.full_name, r.nik, r.birth_date, r.identity_address, r.ktp_photo_url, r.selfie_photo_url,
              r.status, r.rejection_reason, r.billing_cycle, r.subscription_amount, r.submitted_at, u.email,
              COALESCE(NULLIF(BTRIM(up.phone), ''), NULLIF(BTRIM(u.no_hp), '')) AS user_phone
       FROM core.tenant_onboarding_requests r
       LEFT JOIN master.bidang_usaha bu ON bu.id = r.bidang_usaha_id
       LEFT JOIN core.users u ON u.id = r.user_id
       LEFT JOIN core.user_profiles up ON up.user_id = r.user_id
       LEFT JOIN wilayah.provinsi p ON p.id::text = r.provinsi_id
       LEFT JOIN wilayah.kabupaten k ON k.id::text = r.kabupaten_id
       WHERE r.status <> 'WAITING_PAYMENT'
         AND ($1 = 'ALL' OR r.status = $1)
         AND (
           $2::boolean
            OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'GLOBAL')
           OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'PROVINCE' AND r.provinsi_id = $4::text)
           OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'KABUPATEN' AND r.provinsi_id = $4::text AND r.kabupaten_id = $5::text)
         )
       ORDER BY r.submitted_at DESC`, [normalized, isSuperAdmin, scopeLevel, provinceId, kabupatenId],
    );
    return { data: result.rows };
  }

  async getOne(id: string, admin: any = null) {
    const isSuperAdmin = admin?.isSuperAdmin === true;
    const scopeLevel = String(admin?.admin_scope_level ?? "").toUpperCase();
    const provinceId = String(admin?.admin_province_id ?? "");
    const kabupatenId = String(admin?.admin_kabupaten_id ?? "");
    const result = await this.pool.query(
      `SELECT r.id, r.user_id, r.store_name, r.slug, r.description, r.address, r.latitude, r.longitude,
              r.bidang_usaha_id, bu.nama AS bidang_usaha_name,
              r.provinsi_id, p.name AS provinsi_name, r.kabupaten_id, k.name AS kabupaten_name,
              r.full_name, r.nik, r.birth_date, r.identity_address, r.ktp_photo_url, r.selfie_photo_url,
              r.status, r.rejection_reason, r.billing_cycle, r.subscription_amount, r.submitted_at, u.email,
              COALESCE(NULLIF(BTRIM(up.phone), ''), NULLIF(BTRIM(u.no_hp), '')) AS user_phone
       FROM core.tenant_onboarding_requests r
       LEFT JOIN master.bidang_usaha bu ON bu.id = r.bidang_usaha_id
       LEFT JOIN core.users u ON u.id = r.user_id
       LEFT JOIN core.user_profiles up ON up.user_id = r.user_id
       LEFT JOIN wilayah.provinsi p ON p.id::text = r.provinsi_id
       LEFT JOIN wilayah.kabupaten k ON k.id::text = r.kabupaten_id
       WHERE r.id = $1::uuid AND r.status <> 'WAITING_PAYMENT'
         AND (
           $2::boolean
            OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'GLOBAL')
           OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'PROVINCE' AND r.provinsi_id = $4::text)
           OR (r.status = 'WAITING_VERIFICATION' AND $3::text = 'KABUPATEN' AND r.provinsi_id = $4::text AND r.kabupaten_id = $5::text)
         )
       LIMIT 1`,
      [id, isSuperAdmin, scopeLevel, provinceId, kabupatenId],
    );
    if (!result.rows[0]) throw new BadRequestException("Pengajuan tenant tidak ditemukan.");
    return { application: result.rows[0] };
  }

}
