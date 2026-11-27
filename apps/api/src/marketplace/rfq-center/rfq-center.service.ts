import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import PDFDocument from "pdfkit";
import sharp from "sharp";
import { randomUUID } from "crypto";
import { NotificationsService } from "../../notifications/notifications.service";
import { RfqUploadService } from "../../upload/rfq/rfq-upload.service";

export type RFQMode = "company" | "tenant";
const RFQ_OFFER_PDF_NAME = "Surat-Penawaran.pdf";

const idr = (value: unknown) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number(value ?? 0) || 0);

function spellRupiah(value: unknown) {
  const number = Math.max(0, Math.round(Number(value ?? 0) || 0));
  if (number === 0) return "Nol rupiah";
  const words = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const spell = (amount: number): string => {
    if (amount < 12) return words[amount];
    if (amount < 20) return `${spell(amount - 10)} belas`;
    if (amount < 100) return `${spell(Math.floor(amount / 10))} puluh${amount % 10 ? ` ${spell(amount % 10)}` : ""}`;
    if (amount < 200) return `seratus${amount > 100 ? ` ${spell(amount - 100)}` : ""}`;
    if (amount < 1000) return `${spell(Math.floor(amount / 100))} ratus${amount % 100 ? ` ${spell(amount % 100)}` : ""}`;
    if (amount < 2000) return `seribu${amount > 1000 ? ` ${spell(amount - 1000)}` : ""}`;
    if (amount < 1_000_000) return `${spell(Math.floor(amount / 1000))} ribu${amount % 1000 ? ` ${spell(amount % 1000)}` : ""}`;
    if (amount < 1_000_000_000) return `${spell(Math.floor(amount / 1_000_000))} juta${amount % 1_000_000 ? ` ${spell(amount % 1_000_000)}` : ""}`;
    if (amount < 1_000_000_000_000) return `${spell(Math.floor(amount / 1_000_000_000))} miliar${amount % 1_000_000_000 ? ` ${spell(amount % 1_000_000_000)}` : ""}`;
    return `${spell(Math.floor(amount / 1_000_000_000_000))} triliun${amount % 1_000_000_000_000 ? ` ${spell(amount % 1_000_000_000_000)}` : ""}`;
  };
  const result = `${spell(number)} rupiah`;
  return result.charAt(0).toLocaleUpperCase("id-ID") + result.slice(1);
}

function normalizePaymentScheme(value: any) {
  const mode = String(value?.mode ?? "").trim().toUpperCase();
  if (mode === "CASH") return { mode: "CASH" as const };
  if (mode !== "INSTALLMENT") throw new BadRequestException("Skema pembayaran RFQ tidak valid.");

  const downPayment = Number(value?.down_payment_percent);
  const installments = Array.isArray(value?.installment_percentages) ? value.installment_percentages.map(Number) : [];
  if (installments.length !== 3 || !Number.isFinite(downPayment)
    || downPayment < 0 || downPayment > 100
    || installments.some((percent: number) => !Number.isFinite(percent) || percent < 0 || percent > 100)) {
    throw new BadRequestException("Persentase uang muka dan termin harus berada di antara 0% sampai 100%.");
  }
  const percentages = [downPayment, ...installments];
  if (percentages.some((percent) => Math.abs(percent * 100 - Math.round(percent * 100)) > 0.000001)) {
    throw new BadRequestException("Persentase uang muka dan termin maksimal memiliki dua angka desimal.");
  }
  const totalHundredths = percentages.reduce((sum, percent) => sum + Math.round(percent * 100), 0);
  if (totalHundredths !== 10_000 || !percentages.some((percent) => percent > 0)) {
    throw new BadRequestException("Total uang muka dan termin harus tepat 100%.");
  }
  return {
    mode: "INSTALLMENT" as const,
    down_payment_percent: downPayment,
    installment_percentages: installments as [number, number, number],
  };
}

function formatPaymentScheme(value: unknown): string {
  if (!value) return "";
  let scheme: any = value;
  if (typeof value === "string") {
    try { scheme = JSON.parse(value); } catch { return value; }
  }
  if (scheme?.mode === "CASH") return "Pembayaran setelah pekerjaan selesai atau barang diterima.";
  if (scheme?.mode === "INSTALLMENT") {
    const formatPercent = (percent: unknown) => Number(percent).toLocaleString("id-ID", { maximumFractionDigits: 2 });
    const parts = [
      Number(scheme.down_payment_percent) > 0 ? `Uang muka ${formatPercent(scheme.down_payment_percent)}%` : "",
      ...(Array.isArray(scheme.installment_percentages)
        ? scheme.installment_percentages.map((percent: unknown, index: number) => Number(percent) > 0 ? `Termin ${index + 1} ${formatPercent(percent)}%` : "")
        : []),
    ].filter(Boolean);
    return parts.join(" · ");
  }
  return String(value);
}

const terbilang = (value: number): string => {
  const words = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const n = Math.floor(Math.abs(value));
  if (n < 12) return words[n];
  if (n < 20) return `${terbilang(n - 10)} belas`;
  if (n < 100) return `${terbilang(Math.floor(n / 10))} puluh ${terbilang(n % 10)}`.trim();
  if (n < 200) return `seratus ${terbilang(n - 100)}`.trim();
  if (n < 1000) return `${terbilang(Math.floor(n / 100))} ratus ${terbilang(n % 100)}`.trim();
  if (n < 2000) return `seribu ${terbilang(n - 1000)}`.trim();
  if (n < 1_000_000) return `${terbilang(Math.floor(n / 1000))} ribu ${terbilang(n % 1000)}`.trim();
  if (n < 1_000_000_000) return `${terbilang(Math.floor(n / 1_000_000))} juta ${terbilang(n % 1_000_000)}`.trim();
  if (n < 1_000_000_000_000) return `${terbilang(Math.floor(n / 1_000_000_000))} miliar ${terbilang(n % 1_000_000_000)}`.trim();
  return `${terbilang(Math.floor(n / 1_000_000_000_000))} triliun ${terbilang(n % 1_000_000_000_000)}`.trim();
};

@Injectable()
export class RFQCenterService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
    private readonly rfqUpload: RfqUploadService,
  ) {}

  private async deleteRfqUploads(fileUrls: unknown[]) {
    await Promise.all(fileUrls.map(async (fileUrl) => {
      try {
        await this.rfqUpload.deleteUploadUrl(fileUrl);
      } catch (error) {
        console.warn("Gagal menghapus lampiran RFQ dari S3:", error);
      }
    }));
  }

  async validateInvitee(mode: RFQMode, user: any, input: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const provinceId = String(input?.province_id ?? "").trim();
    const cityId = String(input?.city_id ?? "").trim();
    const name = String(input?.name ?? "").trim();
    if (!provinceId || !cityId || name.length < 2) {
      throw new BadRequestException("Pilih provinsi dan kabupaten/kota, lalu isi nama minimal 2 karakter.");
    }

    const matches = await this.dataSource.query(
      `SELECT candidate.entity_type, candidate.entity_id, candidate.account_id,
              candidate.company_name, candidate.name,
              candidate.province_name, candidate.kabupaten_name
       FROM (
         SELECT 'COMPANY'::text AS entity_type, c.id::text AS entity_id,
                c.id::text AS account_id, c.company_name AS company_name,
                c.company_name AS name, p.name AS province_name, k.name AS kabupaten_name
         FROM companies.company c
         INNER JOIN wilayah.provinsi p ON p.id::text = c.provinsi_id::text
         INNER JOIN wilayah.kabupaten k ON k.id::text = c.kabupaten_id::text
         WHERE c.provinsi_id::text = $1 AND c.kabupaten_id::text = $2
           AND LOWER(BTRIM(c.company_name)) = LOWER(BTRIM($3))
           AND c.is_active = true
         UNION ALL
         SELECT 'COMPANY_UNIT'::text AS entity_type, cu.unit_uuid::text AS entity_id,
                c.id::text AS account_id, c.company_name AS company_name,
                cu.unit_name AS name, p.name AS province_name, k.name AS kabupaten_name
         FROM companies.company_units cu
         JOIN companies.company c ON c.id = cu.company_id AND c.is_active = true
         JOIN wilayah.provinsi p ON p.id::text = COALESCE(cu.provinsi_id, c.provinsi_id)::text
         JOIN wilayah.kabupaten k ON k.id::text = COALESCE(cu.kabupaten_id, c.kabupaten_id)::text
         WHERE COALESCE(cu.provinsi_id, c.provinsi_id)::text = $1
           AND COALESCE(cu.kabupaten_id, c.kabupaten_id)::text = $2
           AND LOWER(BTRIM(cu.unit_name)) = LOWER(BTRIM($3))
           AND cu.is_active = true
         UNION ALL
         SELECT 'TENANT'::text AS entity_type, t.id::text AS entity_id,
                t.id::text AS account_id, NULL::text AS company_name,
                t.nama AS name, p.name AS province_name, k.name AS kabupaten_name
         FROM core.tenants t
         INNER JOIN wilayah.provinsi p ON p.id::text = t.provinsi_id::text
         INNER JOIN wilayah.kabupaten k ON k.id::text = t.kabupaten_id::text
         WHERE t.provinsi_id::text = $1 AND t.kabupaten_id::text = $2
           AND LOWER(BTRIM(t.nama)) = LOWER(BTRIM($3))
           AND t.is_active = true
       ) candidate
       LIMIT 2`,
      [provinceId, cityId, name],
    );

    const ownId = companyId ?? tenantId;
    if (matches.some((match: any) => match.account_id === ownId)) {
      return { status: "self" };
    }
    if (!matches.length) return { status: "not_found" };
    if (matches.length > 1) return { status: "ambiguous" };
    return { status: "valid", recipient: matches[0] };
  }

  private hasModeRole(user: any, mode: RFQMode) {
    const requiredRole = mode === "company" ? "owner" : "seller";
    return Array.isArray(user?.roles) && user.roles.some((role: any) => {
      const scopeCode = String(role?.scope_code ?? role?.scope ?? "").trim().toUpperCase();
      const sameCompany = mode !== "company" || role?.source !== "company" || String(role?.company_id ?? "") === String(user?.company_id ?? "");
      return sameCompany && scopeCode === mode.toUpperCase() && String(role?.name ?? "").trim().toLowerCase() === requiredRole;
    });
  }

  private assertMarketplaceAccess(user: any) {
    const companyAccess = Boolean(user?.company_id) && this.hasModeRole(user, "company");
    const tenantAccess = Boolean(user?.tenant_id ?? user?.tenantId) && this.hasModeRole(user, "tenant");
    if (!companyAccess && !tenantAccess) {
      throw new ForbiddenException("RFQ Center hanya dapat diakses Company dengan role OWNER atau Tenant dengan role SELLER.");
    }
  }

  private marketplaceAudience(user: any) {
    this.assertMarketplaceAccess(user);
    return {
      companyId: user?.company_id && this.hasModeRole(user, "company") ? String(user.company_id) : null,
      tenantId: (user?.tenant_id ?? user?.tenantId) && this.hasModeRole(user, "tenant")
        ? String(user.tenant_id ?? user.tenantId)
        : null,
    };
  }

  private async notifyClosedRFQInvitees(rfq: any) {
    try {
      const recipients = await this.dataSource.query(
        `SELECT DISTINCT recipient.user_id::text AS user_id,
                recipient.entity_type, recipient.entity_id::text AS entity_id
         FROM (
           SELECT 'COMPANY'::text AS entity_type, ir.company_id AS entity_id, c.owner_user_id AS user_id
           FROM marketplace.rfq_invited_recipients ir
           JOIN companies.company c ON c.id = ir.company_id
           WHERE ir.rfq_id = $1::uuid AND c.owner_user_id IS NOT NULL
           UNION ALL
           SELECT 'COMPANY'::text AS entity_type, ir.company_id AS entity_id, c.user_id AS user_id
           FROM marketplace.rfq_invited_recipients ir
           JOIN companies.company c ON c.id = ir.company_id
           WHERE ir.rfq_id = $1::uuid AND c.user_id IS NOT NULL
           UNION ALL
           SELECT 'COMPANY'::text AS entity_type, ir.company_id AS entity_id, u.id AS user_id
           FROM marketplace.rfq_invited_recipients ir
           JOIN core.users u ON u.company_id = ir.company_id
           WHERE ir.rfq_id = $1::uuid AND EXISTS (
             SELECT 1
             FROM core.user_roles ur
             LEFT JOIN core.roles r ON r.id = ur.role_id
             LEFT JOIN core.role_scopes rs ON rs.id = r.scope_id
             LEFT JOIN core.company_roles cr ON cr.id = ur.company_role_id
             LEFT JOIN core.role_scopes crs ON crs.id = cr.scope_id
             WHERE ur.user_id = u.id
               AND ((LOWER(r.name) = 'owner' AND rs.code = 'COMPANY')
                 OR (LOWER(cr.name) = 'owner' AND crs.code = 'COMPANY' AND cr.company_id = ir.company_id))
           )
           UNION ALL
           SELECT 'TENANT'::text AS entity_type, ir.tenant_id AS entity_id, u.id AS user_id
           FROM marketplace.rfq_invited_recipients ir
           JOIN core.users u ON u.tenant_id = ir.tenant_id
           WHERE ir.rfq_id = $1::uuid
         ) recipient
         WHERE recipient.user_id IS NOT NULL
           AND NOT EXISTS (
             SELECT 1 FROM core.notifications n
             WHERE n.user_id = recipient.user_id AND n.ref_id::text = $1::text
               AND n.ref_type = CASE WHEN recipient.entity_type = 'COMPANY'
                 THEN 'rfq_invitation_company' ELSE 'rfq_invitation_tenant' END
           )`,
        [rfq.id],
      );
      const uniqueRecipients = new Map<string, any>();
      for (const recipient of recipients) {
        uniqueRecipients.set(`${recipient.user_id}:${recipient.entity_type}:${recipient.entity_id}`, recipient);
      }
      await Promise.all([...uniqueRecipients.values()].map((recipient: any) => {
        const url = recipient.entity_type === "COMPANY"
          ? `/dashboard/rfq-center/penawaran/${rfq.id}`
          : `/dashboard/${encodeURIComponent(String(recipient.entity_id))}/rfq-center/penawaran/${rfq.id}`;
        return this.notifications.notifyUser(String(recipient.user_id), "system", {
          title: "Undangan RFQ baru",
          message: `Anda diundang mengikuti RFQ “${rfq.title}” (${rfq.internal_reference}). Batas penawaran: ${new Date(rfq.submission_deadline).toLocaleDateString("id-ID")}.`,
          ref_id: String(rfq.id),
          ref_type: recipient.entity_type === "COMPANY" ? "rfq_invitation_company" : "rfq_invitation_tenant",
          url,
        });
      }));
    } catch (error) {
      // Notification delivery must not undo an already-published RFQ.
      console.error("Gagal mengirim notifikasi undangan RFQ:", error);
    }
  }

  private scope(mode: RFQMode, user: any) {
    const ownerId = mode === "company" ? user?.company_id : user?.tenant_id;
    if (!ownerId || !this.hasModeRole(user, mode)) {
      throw new ForbiddenException(mode === "company"
        ? "Akses RFQ Company hanya tersedia untuk role OWNER."
        : "Akses RFQ Tenant hanya tersedia untuk role SELLER.");
    }
    return mode === "company"
      ? { companyId: String(ownerId), tenantId: null }
      : { companyId: null, tenantId: String(ownerId) };
  }

  private validatePayload(payload: any) {
    if (!payload || typeof payload !== "object") throw new BadRequestException("Data RFQ tidak valid.");
    if (!["terbuka", "tertutup"].includes(payload.rfq_type)) throw new BadRequestException("Tipe RFQ tidak valid.");
    if (!["tender", "nego"].includes(payload.procurement_method)) throw new BadRequestException("Metode pengadaan tidak valid.");
    if (!["barang", "jasa", "both"].includes(payload.procurement_type)) throw new BadRequestException("Jenis pengadaan tidak valid.");
    if (!String(payload.internal_reference ?? "").trim() || !String(payload.title ?? "").trim()) throw new BadRequestException("Referensi dan judul RFQ wajib diisi.");
    if (!Number.isInteger(Number(payload.duration_days)) || Number(payload.duration_days) <= 0) throw new BadRequestException("Jangka waktu RFQ tidak valid.");
    if (payload.estimated_budget != null && (!Number.isFinite(Number(payload.estimated_budget)) || Number(payload.estimated_budget) <= 0)) throw new BadRequestException("Estimasi budget harus lebih besar dari nol.");
    if (!String(payload.scope ?? "").trim()) throw new BadRequestException("Ruang lingkup RFQ wajib diisi.");
    const requestingUnitUuid = String(payload.requesting_unit_uuid ?? "").trim() || null;
    if (requestingUnitUuid && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestingUnitUuid)) {
      throw new BadRequestException("Unit usaha pemilik kebutuhan tidak valid.");
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0) throw new BadRequestException("Tambahkan minimal satu item RFQ.");
    if (payload.items.some((item: any) => !["barang", "jasa"].includes(item?.item_type)
      || !String(item?.name ?? "").trim() || !String(item?.product_unit_id ?? "").trim()
      || !String(item?.unit_name ?? "").trim() || !Number.isFinite(Number(item?.quantity)) || Number(item.quantity) <= 0)) {
      throw new BadRequestException("Data item RFQ belum lengkap atau tidak valid.");
    }
    if (payload.items.some((item: any) => (payload.procurement_type === "barang" && item.item_type !== "barang")
      || (payload.procurement_type === "jasa" && item.item_type !== "jasa")
      || (payload.procurement_type === "both" && !["barang", "jasa"].includes(item.item_type)))) {
      throw new BadRequestException("Jenis item tidak sesuai dengan jenis pengadaan RFQ.");
    }
    if (payload.items.some((item: any) => item.estimated_price != null
      && (!Number.isFinite(Number(item.estimated_price)) || Number(item.estimated_price) <= 0))) {
      throw new BadRequestException("Estimasi harga item harus lebih besar dari nol.");
    }
    const location = payload.location ?? {};
    if (!["province_id", "city_id", "district_id", "village_id", "address_line", "postal_code"].every((key) => String(location[key] ?? "").trim())) {
      throw new BadRequestException("Lokasi pekerjaan/pengiriman RFQ belum lengkap.");
    }
    if (!/^\d{5}$/.test(String(location.postal_code))) throw new BadRequestException("Kode pos harus terdiri dari 5 angka.");
    const terms = payload.offer_terms ?? {};
    const deadlineValue = String(terms.submission_deadline ?? "");
    const deadline = /^\d{4}-\d{2}-\d{2}$/.test(deadlineValue)
      ? new Date(`${deadlineValue}T23:59:59+07:00`)
      : new Date(deadlineValue);
    if (!Number.isFinite(deadline.getTime())) throw new BadRequestException("Batas akhir penawaran tidak valid.");
    if (!["include_tax", "exclude_tax", "no_tax"].includes(terms.tax_treatment)) throw new BadRequestException("Ketentuan pajak penawaran wajib dipilih.");
    const paymentScheme = normalizePaymentScheme(terms.payment_scheme);
    const invitedRecipients: Array<{ entity_type: "COMPANY" | "COMPANY_UNIT" | "TENANT"; entity_id: string }> = [];
    const seenRecipientKeys = new Set<string>();
    for (const recipient of Array.isArray(payload.invited_recipients) ? payload.invited_recipients : []) {
      const entityType = String(recipient?.entity_type ?? "").trim().toUpperCase();
      const entityId = String(recipient?.entity_id ?? "").trim();
      const key = `${entityType}:${entityId}`;
      if (seenRecipientKeys.has(key)) continue;
      seenRecipientKeys.add(key);
      invitedRecipients.push({ entity_type: entityType as "COMPANY" | "COMPANY_UNIT" | "TENANT", entity_id: entityId });
    }
    if (invitedRecipients.some((recipient: any) =>
      !["COMPANY", "COMPANY_UNIT", "TENANT"].includes(recipient.entity_type)
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(recipient.entity_id))) {
      throw new BadRequestException("Data penerima undangan Company/Unit Usaha/Tenant tidak valid.");
    }
    if (payload.rfq_type === "tertutup" && !invitedRecipients.length) throw new BadRequestException("RFQ tertutup harus mengundang minimal satu Company, Unit Usaha, atau Tenant.");
    if (payload.rfq_type === "terbuka" && invitedRecipients.length) throw new BadRequestException("RFQ terbuka tidak menggunakan daftar undangan.");
    return {
      ...payload,
      internal_reference: String(payload.internal_reference).trim(),
      title: String(payload.title).trim(),
      requesting_unit_uuid: requestingUnitUuid,
      offer_terms: { ...terms, payment_scheme: paymentScheme },
      invited_recipients: invitedRecipients,
      deadline,
    };
  }

  private async assertInviteesExist(
    query: (sql: string, parameters?: any[]) => Promise<any>,
    recipients: Array<{ entity_type: "COMPANY" | "COMPANY_UNIT" | "TENANT"; entity_id: string }>,
    ownerCompanyId: string | null,
    ownerTenantId: string | null,
  ) {
    const resolved: Array<{
      entity_type: "COMPANY" | "COMPANY_UNIT" | "TENANT";
      entity_id: string;
      company_id: string | null;
      unit_uuid: string | null;
      tenant_id: string | null;
    }> = [];
    const seenAccounts = new Set<string>();
    for (const recipient of recipients) {
      let accountId: string;
      let target: (typeof resolved)[number];
      if (recipient.entity_type === "COMPANY") {
        const rows = await query(`SELECT id::text AS id FROM companies.company WHERE id = $1::uuid AND is_active = true`, [recipient.entity_id]);
        if (!rows.length) throw new BadRequestException("Company penerima tidak ditemukan atau tidak aktif.");
        accountId = String(rows[0].id);
        target = { ...recipient, company_id: accountId, unit_uuid: null, tenant_id: null };
      } else if (recipient.entity_type === "COMPANY_UNIT") {
        const rows = await query(
          `SELECT cu.unit_uuid::text AS unit_id, cu.company_id::text AS company_id
           FROM companies.company_units cu
           JOIN companies.company c ON c.id = cu.company_id
           WHERE cu.unit_uuid = $1::uuid AND cu.is_active = true AND c.is_active = true`,
          [recipient.entity_id],
        );
        if (!rows.length) throw new BadRequestException("Company Unit penerima tidak ditemukan atau tidak aktif.");
        accountId = String(rows[0].company_id);
        target = { ...recipient, company_id: accountId, unit_uuid: String(rows[0].unit_id), tenant_id: null };
      } else {
        const rows = await query(`SELECT id::text AS id FROM core.tenants WHERE id = $1::uuid AND is_active = true`, [recipient.entity_id]);
        if (!rows.length) throw new BadRequestException("Tenant penerima tidak ditemukan atau tidak aktif.");
        accountId = String(rows[0].id);
        target = { ...recipient, company_id: null, unit_uuid: null, tenant_id: accountId };
      }
      if ((ownerCompanyId && accountId === ownerCompanyId) || (ownerTenantId && accountId === ownerTenantId)) {
        throw new BadRequestException("Akun pembuat RFQ tidak dapat mengundang dirinya sendiri.");
      }
      const accountKey = target.tenant_id ? `TENANT:${accountId}` : `COMPANY:${accountId}`;
      if (seenAccounts.has(accountKey)) throw new BadRequestException("Company/Tenant tersebut sudah ada dalam daftar undangan.");
      seenAccounts.add(accountKey);
      resolved.push(target);
    }
    return resolved;
  }

  private async writeChildren(query: (sql: string, parameters?: any[]) => Promise<any>, rfqId: string, payload: any, files: any[], itemImages: any[], itemImageIndexes: number[], userId: string, tenantId: string | null, updateItems = false) {
    const itemIds: string[] = [];
    for (const [index, item] of payload.items.entries()) {
      let itemName = String(item.name).trim();
      let brandId = item.brand_id || null;
      let brandName = item.brand_name || null;
      let productImageUrl = null;
      const sourceProductId = String(item.source_product_id ?? "").trim() || null;
      if (sourceProductId) {
        if (item.item_type !== "barang" || (!tenantId && !payload.requesting_unit_uuid)) {
          throw new BadRequestException("Produk katalog hanya dapat dipakai pada RFQ Tenant atau kebutuhan Company Unit.");
        }
        const sourceRows = await query(
          `SELECT p.id, p.name, p.brand_id::text AS brand_id, p.image_url,
                  bc.name AS brand_name, u.name AS unit_name, u.symbol AS unit_symbol
           FROM inventory.products p
           JOIN inventory.product_unit_prices pup
             ON pup.product_id = p.id AND pup.unit_id::text = $2 AND pup.variant_id IS NULL
           LEFT JOIN inventory.product_units_configuration u ON u.id = pup.unit_id
           LEFT JOIN inventory.brand_configuration bc
             ON bc.id = p.brand_id AND bc.is_active = true
            AND ((p.tenant_id IS NOT NULL AND p.unit_uuid IS NULL AND bc.tenant_id = p.tenant_id AND bc.unit_uuid IS NULL)
              OR (p.unit_uuid IS NOT NULL AND p.tenant_id IS NULL AND bc.unit_uuid = p.unit_uuid AND bc.tenant_id IS NULL))
           WHERE p.id = $1::uuid AND p.is_active = true
             AND ((p.tenant_id = $3::uuid AND p.unit_uuid IS NULL AND $3::uuid IS NOT NULL)
               OR (p.unit_uuid = $4::uuid AND p.tenant_id IS NULL AND $4::uuid IS NOT NULL))
           LIMIT 1`,
          [sourceProductId, String(item.product_unit_id), tenantId, payload.requesting_unit_uuid ?? null],
        );
        if (!sourceRows.length) {
          throw new BadRequestException("Produk atau satuan tidak berasal dari katalog Tenant/Company Unit yang dipilih.");
        }
        const product = sourceRows[0];
        itemName = String(product.name);
        brandId = product.brand_id ?? null;
        brandName = product.brand_name ?? null;
        productImageUrl = product.image_url ?? null;
        item.unit_name = String(product.unit_symbol ?? product.unit_name ?? "").trim();
      }
      if (updateItems && item.id) {
        const updated = await query(
          `UPDATE marketplace.rfq_items
           SET item_type=$3, name=$4, brand_id=$5::uuid, brand_name=$6, quantity=$7,
               product_unit_id=$8, unit_name=$9, estimated_price=$10, sort_order=$11,
               source_product_id=$12::uuid, product_image_url=$13
           WHERE id=$1::uuid AND rfq_id=$2::uuid RETURNING id`,
          [item.id, rfqId, item.item_type, itemName, brandId, brandName, Number(item.quantity),
            String(item.product_unit_id), String(item.unit_name).trim(), item.estimated_price ?? null,
            index, sourceProductId, productImageUrl],
        );
        if (!updated.length) throw new BadRequestException("Item RFQ yang diperbarui tidak valid.");
        itemIds[index] = String(updated[0].id);
      } else {
        const inserted = await query(
          `INSERT INTO marketplace.rfq_items
            (rfq_id, item_type, name, brand_id, brand_name, quantity, product_unit_id, unit_name, estimated_price, sort_order, source_product_id, product_image_url)
           VALUES ($1::uuid, $2, $3, $4::uuid, $5, $6, $7::uuid, $8, $9, $10, $11::uuid, $12) RETURNING id`,
          [rfqId, item.item_type, itemName, brandId, brandName,
            Number(item.quantity), String(item.product_unit_id), String(item.unit_name).trim(), item.estimated_price ?? null, index, sourceProductId, productImageUrl],
        );
        itemIds[index] = String(inserted[0].id);
      }
    }
    for (const recipient of payload.invited_recipients) {
      await query(
        `INSERT INTO marketplace.rfq_invited_recipients (rfq_id, company_id, unit_uuid, tenant_id)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid)`,
        [rfqId, recipient.company_id, recipient.unit_uuid, recipient.tenant_id],
      );
    }
    for (const file of files) {
      const kind = file.fieldname === "images" ? "image" : "document";
      await query(
        `INSERT INTO marketplace.rfq_attachments (rfq_id, file_kind, original_name, file_name, file_url, mime_type, size_bytes)
         VALUES ($1::uuid, $2, $3, $4, $5, $6, $7)`,
        [rfqId, kind, file.originalname, file.filename, `/uploads/rfq/${userId}/${file.filename}`, file.mimetype, file.size],
      );
    }
    for (const [index, file] of itemImages.entries()) {
      const itemId = itemIds[itemImageIndexes[index]];
      if (!itemId) throw new BadRequestException("Foto barang tidak terhubung dengan item RFQ yang valid.");
      await query(
        `INSERT INTO marketplace.rfq_attachments (rfq_id, rfq_item_id, file_kind, original_name, file_name, file_url, mime_type, size_bytes)
         VALUES ($1::uuid, $2::uuid, 'image', $3, $4, $5, $6, $7)`,
        [rfqId, itemId, file.originalname, file.filename, `/uploads/rfq/${userId}/${file.filename}`, file.mimetype, file.size],
      );
    }
  }

  async createDraft(mode: RFQMode, user: any, rawPayload: any, files: any[], itemImages: any[] = []) {
    const { companyId, tenantId } = this.scope(mode, user);
    const payload = this.validatePayload(rawPayload);
    const itemImageIndexes = Array.isArray(payload.item_image_indexes) ? payload.item_image_indexes : [];
    if (itemImageIndexes.length !== itemImages.length
      || itemImageIndexes.some((value: any) => !Number.isInteger(value) || value < 0 || value >= payload.items.length || payload.items[value]?.item_type !== "barang")
      || new Set(itemImageIndexes).size !== itemImageIndexes.length) {
      throw new BadRequestException("Pemetaan foto barang tidak valid.");
    }
    return this.dataSource.transaction(async (manager) => {
      const query = manager.query.bind(manager);
      const duplicate = await query(
        `SELECT id FROM marketplace.rfqs
         WHERE internal_reference = $1 AND (($2::uuid IS NOT NULL AND company_id = $2::uuid) OR ($3::uuid IS NOT NULL AND tenant_id = $3::uuid)) LIMIT 1`,
        [payload.internal_reference, companyId, tenantId],
      );
      if (duplicate.length) throw new BadRequestException("Nomor referensi RFQ sudah digunakan.");
      if (payload.requesting_unit_uuid) {
        if (!companyId || tenantId) throw new BadRequestException("Unit usaha hanya dapat dipilih untuk RFQ Company.");
        const requestingUnits = await query(
          `SELECT unit_uuid FROM companies.company_units
           WHERE unit_uuid = $1::uuid AND company_id = $2::uuid AND is_active = true`,
          [payload.requesting_unit_uuid, companyId],
        );
        if (!requestingUnits.length) throw new BadRequestException("Unit usaha tidak aktif atau bukan milik Company ini.");
      }
      payload.invited_recipients = await this.assertInviteesExist(query, payload.invited_recipients, companyId, tenantId);
      const loc = payload.location;
      const terms = payload.offer_terms;
      const rows = await query(
        `INSERT INTO marketplace.rfqs
          (company_id, tenant_id, created_by, rfq_type, internal_reference, procurement_method, procurement_type, title,
           duration_days, estimated_budget, scope, technical_specification, province_id, city_id, district_id, village_id,
           address_line, postal_code, latitude, longitude, submission_deadline, tax_treatment, payment_scheme, requesting_unit_uuid, status)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24::uuid, 'DRAFT')
         RETURNING id, status, created_at`,
        [companyId, tenantId, user.id, payload.rfq_type, payload.internal_reference, payload.procurement_method,
          payload.procurement_type, payload.title, Number(payload.duration_days), payload.estimated_budget ?? null,
          String(payload.scope).trim(), payload.technical_specification || null, loc.province_id, loc.city_id, loc.district_id,
          loc.village_id, String(loc.address_line).trim(), String(loc.postal_code), loc.latitude ?? null, loc.longitude ?? null,
          payload.deadline, terms.tax_treatment, JSON.stringify(terms.payment_scheme), payload.requesting_unit_uuid],
      );
      const rfq = rows[0];
      await this.writeChildren(query, rfq.id, payload, files, itemImages, itemImageIndexes, String(user.id), tenantId);
      return { message: "RFQ tersimpan sebagai draft.", rfq: { ...rfq, internal_reference: payload.internal_reference, title: payload.title } };
    });
  }

  async updateDraft(mode: RFQMode, user: any, rfqId: string, rawPayload: any, files: any[], itemImages: any[] = []) {
    const { companyId, tenantId } = this.scope(mode, user);
    const payload = this.validatePayload(rawPayload);
    const itemImageIndexes = Array.isArray(payload.item_image_indexes) ? payload.item_image_indexes : [];
    if (itemImageIndexes.length !== itemImages.length
      || itemImageIndexes.some((value: any) => !Number.isInteger(value) || value < 0 || value >= payload.items.length || payload.items[value]?.item_type !== "barang")
      || new Set(itemImageIndexes).size !== itemImageIndexes.length) {
      throw new BadRequestException("Pemetaan foto barang tidak valid.");
    }
    const retainedIds = Array.isArray(payload.retained_attachment_ids)
      ? [...new Set(payload.retained_attachment_ids.map((value: any) => String(value).trim()).filter(Boolean))]
      : [];

    const deletedFileUrls: string[] = [];
    const result = await this.dataSource.transaction(async (manager) => {
      const query = manager.query.bind(manager);
      const ownerRows = await query(
        `SELECT id FROM marketplace.rfqs
         WHERE id=$1::uuid AND status='DRAFT'
           AND (($2::uuid IS NOT NULL AND company_id=$2::uuid) OR ($3::uuid IS NOT NULL AND tenant_id=$3::uuid))
         FOR UPDATE`,
        [rfqId, companyId, tenantId],
      );
      if (!ownerRows.length) throw new NotFoundException("Draft RFQ tidak ditemukan atau sudah dipublikasikan.");
      const duplicate = await query(
        `SELECT id FROM marketplace.rfqs
         WHERE internal_reference=$1 AND id<>$2::uuid
           AND (($3::uuid IS NOT NULL AND company_id=$3::uuid) OR ($4::uuid IS NOT NULL AND tenant_id=$4::uuid)) LIMIT 1`,
        [payload.internal_reference, rfqId, companyId, tenantId],
      );
      if (duplicate.length) throw new BadRequestException("Nomor referensi RFQ sudah digunakan.");
      if (payload.requesting_unit_uuid) {
        if (!companyId || tenantId) throw new BadRequestException("Unit usaha hanya dapat dipilih untuk RFQ Company.");
        const units = await query(
          `SELECT unit_uuid FROM companies.company_units WHERE unit_uuid=$1::uuid AND company_id=$2::uuid AND is_active=true`,
          [payload.requesting_unit_uuid, companyId],
        );
        if (!units.length) throw new BadRequestException("Unit usaha tidak aktif atau bukan milik Company ini.");
      }
      payload.invited_recipients = await this.assertInviteesExist(query, payload.invited_recipients, companyId, tenantId);
      const attachments = await query(`SELECT id, file_url, rfq_item_id FROM marketplace.rfq_attachments WHERE rfq_id=$1::uuid`, [rfqId]);
      const ownedAttachmentIds = new Set(attachments.map((row: any) => String(row.id)));
      if (retainedIds.some((id: string) => !ownedAttachmentIds.has(id))) {
        throw new BadRequestException("Lampiran yang dipertahankan tidak valid.");
      }

      const loc = payload.location;
      const terms = payload.offer_terms;
      await query(
        `UPDATE marketplace.rfqs SET rfq_type=$2, internal_reference=$3, procurement_method=$4,
          procurement_type=$5, title=$6, duration_days=$7, estimated_budget=$8, scope=$9,
          technical_specification=$10, province_id=$11, city_id=$12, district_id=$13, village_id=$14,
          address_line=$15, postal_code=$16, latitude=$17, longitude=$18, submission_deadline=$19,
          tax_treatment=$20, payment_scheme=$21::jsonb, requesting_unit_uuid=$22::uuid, updated_at=now()
         WHERE id=$1::uuid`,
        [rfqId, payload.rfq_type, payload.internal_reference, payload.procurement_method, payload.procurement_type,
          payload.title, Number(payload.duration_days), payload.estimated_budget ?? null, String(payload.scope).trim(),
          payload.technical_specification || null, loc.province_id, loc.city_id, loc.district_id, loc.village_id,
          String(loc.address_line).trim(), String(loc.postal_code), loc.latitude ?? null, loc.longitude ?? null,
          payload.deadline, terms.tax_treatment, JSON.stringify(terms.payment_scheme), payload.requesting_unit_uuid],
      );

      const existingItems = await query(`SELECT id FROM marketplace.rfq_items WHERE rfq_id=$1::uuid`, [rfqId]);
      const existingItemIds = new Set(existingItems.map((row: any) => String(row.id)));
      const submittedIds = payload.items.map((item: any) => String(item.id ?? "").trim()).filter(Boolean);
      if (new Set(submittedIds).size !== submittedIds.length || submittedIds.some((id: string) => !existingItemIds.has(id))) {
        throw new BadRequestException("Daftar item RFQ tidak valid.");
      }
      const removedItemIds = [...existingItemIds].filter((id) => !submittedIds.includes(id));
      const removedItemSet = new Set(removedItemIds);
      const replacedItemIds = itemImageIndexes
        .map((index: number) => String(payload.items[index]?.id ?? "").trim())
        .filter((id: string) => id && existingItemIds.has(id));
      const replacedItemSet = new Set(replacedItemIds);
      deletedFileUrls.push(...attachments
        .filter((row: any) => {
          const id = String(row.id);
          const itemId = String(row.rfq_item_id ?? "");
          return removedItemSet.has(itemId)
            || replacedItemSet.has(itemId)
            || (!retainedIds.includes(id) && (!itemId || submittedIds.includes(itemId)));
        })
        .map((row: any) => String(row.file_url ?? "")));
      if (removedItemIds.length) {
        await query(`DELETE FROM marketplace.rfq_attachments WHERE rfq_id=$1::uuid AND rfq_item_id=ANY($2::uuid[])`, [rfqId, removedItemIds]);
        await query(`DELETE FROM marketplace.rfq_items WHERE rfq_id=$1::uuid AND id=ANY($2::uuid[])`, [rfqId, removedItemIds]);
      }
      await query(`DELETE FROM marketplace.rfq_invited_recipients WHERE rfq_id=$1::uuid`, [rfqId]);
      const submittedItemIds = submittedIds;
      await query(
        `DELETE FROM marketplace.rfq_attachments
         WHERE rfq_id=$1::uuid AND id <> ALL($2::uuid[])
           AND (rfq_item_id IS NULL OR rfq_item_id=ANY($3::uuid[]))`,
        [rfqId, retainedIds, submittedItemIds],
      );
      if (replacedItemIds.length) {
        await query(`DELETE FROM marketplace.rfq_attachments WHERE rfq_id=$1::uuid AND rfq_item_id=ANY($2::uuid[])`, [rfqId, replacedItemIds]);
      }
      await this.writeChildren(query, rfqId, payload, files, itemImages, itemImageIndexes, String(user.id), tenantId, true);
      return { message: "Perubahan draft RFQ berhasil disimpan.", rfq: { id: rfqId, status: "DRAFT", internal_reference: payload.internal_reference, title: payload.title } };
    });
    await this.deleteRfqUploads(deletedFileUrls);
    return result;
  }

  async listMine(mode: RFQMode, user: any, queryParams: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(queryParams.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const ownerColumn = companyId ? "company_id" : "tenant_id";
    const ownerId = companyId ?? tenantId;
    await this.dataSource.query(
      `UPDATE marketplace.rfqs SET status = 'CLOSED', updated_at = now()
       WHERE ${ownerColumn} = $1::uuid AND status = 'PUBLISHED' AND submission_deadline <= now()`,
      [ownerId],
    );
    const where: string[] = [`r.${ownerColumn} = $1::uuid`];
    const params: any[] = [ownerId];
    if (queryParams.status) { params.push(String(queryParams.status).toUpperCase()); where.push(`r.status = $${params.length}`); }
    if (queryParams.search?.trim()) { params.push(`%${String(queryParams.search).trim()}%`); where.push(`(r.title ILIKE $${params.length} OR r.internal_reference ILIKE $${params.length})`); }
    if (queryParams.from) { params.push(queryParams.from); where.push(`r.created_at >= $${params.length}::date`); }
    if (queryParams.to) { params.push(queryParams.to); where.push(`r.created_at < ($${params.length}::date + INTERVAL '1 day')`); }
    const whereSql = where.join(" AND ");
    const [items, counts] = await Promise.all([
      this.dataSource.query(
        `SELECT r.id, r.rfq_type, r.internal_reference, r.procurement_method, r.procurement_type, r.title, r.scope,
                r.requesting_unit_uuid, requesting_unit.unit_name AS requesting_unit_name,
                r.duration_days, r.estimated_budget, r.status, r.submission_deadline, r.published_at, r.created_at, r.updated_at,
                k.name AS city_name, p.name AS province_name,
                cover.file_url AS cover_image_url, cover.original_name AS cover_image_name,
                (SELECT COUNT(*)::int FROM marketplace.rfq_items i WHERE i.rfq_id = r.id) AS item_count,
                (SELECT COUNT(*)::int FROM marketplace.rfq_offers o WHERE o.rfq_id = r.id) AS offer_count
         FROM marketplace.rfqs r
         LEFT JOIN companies.company_units requesting_unit ON requesting_unit.unit_uuid = r.requesting_unit_uuid
         LEFT JOIN wilayah.kabupaten k ON k.id::text = r.city_id
         LEFT JOIN wilayah.provinsi p ON p.id::text = r.province_id
         LEFT JOIN LATERAL (
           SELECT a.file_url, a.original_name
           FROM marketplace.rfq_attachments a
           WHERE a.rfq_id = r.id AND a.file_kind = 'image'
           ORDER BY CASE WHEN a.rfq_item_id IS NULL THEN 0 ELSE 1 END, a.created_at, a.id
           LIMIT 1
         ) cover ON TRUE
         WHERE ${whereSql} ORDER BY r.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset],
      ),
      this.dataSource.query(`SELECT COUNT(*)::int AS total FROM marketplace.rfqs r WHERE ${whereSql}`, params),
    ]);
    return { items, pagination: { page, limit, total: counts[0]?.total ?? 0, totalPages: Math.ceil(Number(counts[0]?.total ?? 0) / limit) } };
  }

  async listMyOffers(mode: RFQMode, user: any, queryParams: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(queryParams.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const clauses = ["o.bidder_company_id IS NOT DISTINCT FROM $1::uuid", "o.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid"];
    const params: any[] = [companyId, tenantId];
    const whereSql = clauses.join(" AND ");
    const [items, counts] = await Promise.all([
      this.dataSource.query(
        `SELECT o.id AS offer_id, o.rfq_id, o.offer_price, o.ppn_rate, o.ppn_amount, o.grand_total, o.duration_days, o.valid_until, o.message,
                o.status AS offer_status, o.submitted_at, o.updated_at,
                r.internal_reference, r.title, r.procurement_type, r.procurement_method, r.rfq_type,
                r.status AS rfq_status, r.submission_deadline,
                (r.status = 'PUBLISHED' AND r.rfq_type = 'terbuka' AND r.submission_deadline > now()) AS is_open_for_offers,
                k.name AS city_name, p.name AS province_name,
                COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name
         FROM marketplace.rfq_offers o
         INNER JOIN marketplace.rfqs r ON r.id = o.rfq_id
         LEFT JOIN companies.company c ON c.id = r.company_id
         LEFT JOIN core.tenants t ON t.id = r.tenant_id
         LEFT JOIN wilayah.kabupaten k ON k.id::text = r.city_id
         LEFT JOIN wilayah.provinsi p ON p.id::text = r.province_id
         WHERE ${whereSql}
         ORDER BY o.updated_at DESC, o.submitted_at DESC
         LIMIT $3 OFFSET $4`,
        [...params, limit, offset],
      ),
      this.dataSource.query(`SELECT COUNT(*)::int AS total FROM marketplace.rfq_offers o WHERE ${whereSql}`, params),
    ]);
    const total = Number(counts[0]?.total ?? 0);
    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async listNegotiations(mode: RFQMode, user: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const ownerId = companyId ?? tenantId;
    const ownerPredicate = companyId
      ? "(r.company_id = $1::uuid OR o.bidder_company_id = $1::uuid)"
      : "(r.tenant_id = $1::uuid OR o.bidder_tenant_id = $1::uuid)";
    const isOwnerExpression = companyId ? "r.company_id = $1::uuid" : "r.tenant_id = $1::uuid";
    const items = await this.dataSource.query(
      `WITH latest_round AS (
         SELECT DISTINCT ON (offer_id) offer_id, id, round_number, proposer_type,
                grand_total, status, message, created_at, accepted_at
         FROM marketplace.rfq_negotiation_rounds
         ORDER BY offer_id, round_number DESC
       )
       SELECT r.id AS rfq_id, o.id AS offer_id, r.title, r.internal_reference,
              ${isOwnerExpression} AS is_owner,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name,
              COALESCE(NULLIF(bc.company_name, ''), NULLIF(bt.nama, ''), o.bidder_name, 'Supplier') AS bidder_name,
              CASE WHEN ${isOwnerExpression}
                THEN COALESCE(NULLIF(bc.company_name, ''), NULLIF(bt.nama, ''), o.bidder_name, 'Supplier')
                ELSE COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ')
              END AS counterpart_name,
              latest_round.round_number, latest_round.proposer_type,
              latest_round.grand_total AS latest_grand_total,
              latest_round.status AS latest_round_status,
              latest_round.message AS latest_message,
              latest_round.created_at AS latest_round_at,
              COALESCE(latest_round.accepted_at, spk.spk_date, spk.generated_at) AS latest_accepted_at,
              COALESCE(round_counts.round_count, 0)::int AS round_count,
              COALESCE(offer_cover.file_url, rfq_cover.file_url) AS cover_image_url,
              COALESCE(offer_cover.original_name, rfq_cover.original_name) AS cover_image_name,
              conversation.id AS conversation_id,
              GREATEST(
                COALESCE(latest_round.accepted_at, latest_round.created_at, o.submitted_at),
                COALESCE(conversation.last_message_at, conversation.created_at, o.submitted_at)
              ) AS activity_at
       FROM marketplace.rfqs r
       JOIN marketplace.rfq_offers o ON o.rfq_id = r.id
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN companies.company bc ON bc.id = o.bidder_company_id
       LEFT JOIN core.tenants bt ON bt.id = o.bidder_tenant_id
       LEFT JOIN latest_round ON latest_round.offer_id = o.id
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id = o.id
       LEFT JOIN LATERAL (
         SELECT COUNT(*)::int AS round_count
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id = o.id
       ) round_counts ON TRUE
       LEFT JOIN LATERAL (
         SELECT a.file_url, a.original_name
         FROM marketplace.rfq_offer_attachments a
         WHERE a.offer_id = o.id AND a.file_kind = 'image'
         ORDER BY CASE WHEN a.rfq_item_id IS NOT NULL THEN 0 ELSE 1 END, a.created_at, a.id
         LIMIT 1
       ) offer_cover ON TRUE
       LEFT JOIN LATERAL (
         SELECT a.file_url, a.original_name
         FROM marketplace.rfq_attachments a
         WHERE a.rfq_id = r.id AND a.file_kind = 'image'
         ORDER BY CASE WHEN a.rfq_item_id IS NULL THEN 0 ELSE 1 END, a.created_at, a.id
         LIMIT 1
       ) rfq_cover ON TRUE
       LEFT JOIN LATERAL (
         SELECT conv.id, conv.created_at, MAX(msg.created_at) AS last_message_at
         FROM marketplace.conversations conv
         LEFT JOIN marketplace.messages msg ON msg.conversation_id = conv.id AND msg.is_deleted = false
         WHERE conv.type = 'rfq_negotiation' AND conv.rfq_id = r.id AND conv.rfq_offer_id = o.id
         GROUP BY conv.id, conv.created_at
         ORDER BY MAX(msg.created_at) DESC NULLS LAST
         LIMIT 1
       ) conversation ON TRUE
       WHERE r.procurement_method = 'nego'
         AND ${ownerPredicate}
         AND (latest_round.id IS NOT NULL OR conversation.id IS NOT NULL)
       ORDER BY activity_at DESC NULLS LAST
       LIMIT 100`,
      [ownerId],
    );
    // Backfill approval notifications for agreements accepted before this sync
    // was deployed; future approvals are notified immediately on acceptance.
    await Promise.all(items
      .filter((item: any) => item.latest_round_status === "ACCEPTED")
      .map(async (item: any) => {
        const context = await this.negotiationContext(item.rfq_id, item.offer_id, user);
        await this.ensureAcceptedNegotiationNotifications(context, item.rfq_id, item.offer_id, String(user?.id ?? ""));
      }));
    return { items };
  }

  private async detail(rfqId: string) {
    const rows = await this.dataSource.query(
      `SELECT r.*, requesting_unit.unit_name AS requesting_unit_name,
              requesting_unit.unit_logo AS requesting_unit_logo,
              CASE WHEN requesting_unit.unit_uuid IS NOT NULL THEN c.company_name ELSE NULL END AS requesting_unit_company_name,
              p.name AS province_name, k.name AS city_name, d.name AS district_name, v.name AS village_name,
              CASE WHEN r.company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS owner_type,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name,
              COALESCE(NULLIF(c.company_address, ''), NULLIF(t.alamat_detail, ''), NULLIF(t.alamat, '')) AS owner_address,
              COALESCE(c.company_logo, t.logo_url) AS owner_logo_url
       FROM marketplace.rfqs r
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN companies.company_units requesting_unit ON requesting_unit.unit_uuid = r.requesting_unit_uuid
       LEFT JOIN wilayah.provinsi p ON p.id::text = r.province_id
       LEFT JOIN wilayah.kabupaten k ON k.id::text = r.city_id
       LEFT JOIN wilayah.kecamatan d ON d.id::text = r.district_id
       LEFT JOIN wilayah.desa v ON v.id::text = r.village_id
       WHERE r.id = $1::uuid`,
      [rfqId],
    );
    if (!rows.length) throw new NotFoundException("RFQ tidak ditemukan.");
    const rfq = rows[0];
    const [items, invitedSuppliers, invitedRecipients, attachments] = await Promise.all([
      this.dataSource.query(`SELECT id, item_type, name, brand_id, brand_name, quantity, product_unit_id, unit_name, estimated_price, sort_order, source_product_id, product_image_url FROM marketplace.rfq_items WHERE rfq_id = $1::uuid ORDER BY sort_order`, [rfqId]),
      this.dataSource.query(`SELECT supplier_uuid FROM marketplace.rfq_invited_suppliers WHERE rfq_id = $1::uuid`, [rfqId]),
      this.dataSource.query(
        `SELECT CASE WHEN ir.tenant_id IS NOT NULL THEN 'TENANT'
                     WHEN ir.unit_uuid IS NOT NULL THEN 'COMPANY_UNIT' ELSE 'COMPANY' END AS entity_type,
                COALESCE(ir.unit_uuid, ir.company_id, ir.tenant_id)::text AS entity_id,
                ir.company_id::text AS account_id,
                COALESCE(NULLIF(cu.unit_name, ''), NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Company/Tenant') AS name,
                c.company_name AS company_name,
                p.name AS province_name, k.name AS kabupaten_name
         FROM marketplace.rfq_invited_recipients ir
         LEFT JOIN companies.company c ON c.id = ir.company_id
         LEFT JOIN companies.company_units cu ON cu.unit_uuid = ir.unit_uuid
         LEFT JOIN core.tenants t ON t.id = ir.tenant_id
         LEFT JOIN wilayah.provinsi p ON p.id::text = COALESCE(cu.provinsi_id, c.provinsi_id, t.provinsi_id)
         LEFT JOIN wilayah.kabupaten k ON k.id::text = COALESCE(cu.kabupaten_id, c.kabupaten_id, t.kabupaten_id)
         WHERE ir.rfq_id = $1::uuid ORDER BY name`,
        [rfqId],
      ),
      this.dataSource.query(`SELECT id, rfq_item_id, file_kind, original_name, file_url, mime_type, size_bytes, created_at FROM marketplace.rfq_attachments WHERE rfq_id = $1::uuid ORDER BY created_at`, [rfqId]),
    ]);
    return {
      ...rfq,
      items,
      invited_supplier_uuids: invitedSuppliers.map((row: any) => row.supplier_uuid),
      invited_recipients: invitedRecipients,
      attachments,
    };
  }

  async getMine(mode: RFQMode, user: any, rfqId: string) {
    const { companyId, tenantId } = this.scope(mode, user);
    const ownerColumn = companyId ? "company_id" : "tenant_id";
    const ownerId = companyId ?? tenantId;
    const rows = await this.dataSource.query(`SELECT id FROM marketplace.rfqs WHERE id = $1::uuid AND ${ownerColumn} = $2::uuid`, [rfqId, ownerId]);
    if (!rows.length) throw new NotFoundException("RFQ tidak ditemukan.");
    return this.detail(rfqId);
  }

  async getMineOffers(mode: RFQMode, user: any, rfqId: string) {
    const { companyId, tenantId } = this.scope(mode, user);
    const ownerColumn = companyId ? "company_id" : "tenant_id";
    const ownerId = companyId ?? tenantId;
    const owned = await this.dataSource.query(
      `SELECT id FROM marketplace.rfqs WHERE id = $1::uuid AND ${ownerColumn} = $2::uuid`,
      [rfqId, ownerId],
    );
    if (!owned.length) throw new NotFoundException("RFQ tidak ditemukan.");

    const [rfq, offers] = await Promise.all([
      this.detail(rfqId),
      this.dataSource.query(
        `SELECT o.id, o.rfq_id, o.bidder_company_id, o.bidder_tenant_id, o.bidder_name,
                o.offer_price AS initial_offer_price, o.ppn_rate AS initial_ppn_rate,
                o.ppn_amount AS initial_ppn_amount, o.grand_total AS initial_grand_total,
                o.duration_days AS initial_duration_days, o.valid_until AS initial_valid_until,
                o.message AS initial_message,
                COALESCE(latest_round.total_amount,o.offer_price) AS offer_price,
                COALESCE(latest_round.ppn_rate,o.ppn_rate) AS ppn_rate,
                COALESCE(latest_round.ppn_amount,o.ppn_amount) AS ppn_amount,
                COALESCE(latest_round.grand_total,o.grand_total) AS grand_total,
                COALESCE(latest_round.duration_days,o.duration_days) AS duration_days,
                COALESCE(latest_round.valid_until,o.valid_until) AS valid_until,
                COALESCE(latest_round.message,o.message) AS message,
                latest_round.round_number AS latest_round_number,
                latest_round.status AS latest_round_status,
                latest_round.proposer_type AS latest_round_proposer_type,
                latest_round.created_at AS latest_round_at,
                latest_round.accepted_at AS latest_round_accepted_at,
                latest_round.items_json AS latest_round_items,
                o.status, o.submitted_at, GREATEST(o.updated_at,latest_round.created_at) AS updated_at,
                CASE WHEN o.bidder_company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS bidder_type,
                COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), o.bidder_name) AS bidder_display_name,
                COALESCE(c.company_logo, t.logo_url) AS bidder_logo_url,
                o.bidder_company_unit_uuid, bidder_unit.unit_name AS bidder_company_unit_name,
                bidder_unit.unit_logo AS bidder_company_unit_logo
         FROM marketplace.rfq_offers o
         LEFT JOIN LATERAL (
           SELECT nr.round_number,nr.status,nr.proposer_type,nr.total_amount,nr.ppn_rate,nr.ppn_amount,
                  nr.grand_total,nr.duration_days,nr.valid_until,nr.message,nr.items_json,nr.created_at,nr.accepted_at
           FROM marketplace.rfq_negotiation_rounds nr
           WHERE nr.offer_id=o.id
           ORDER BY nr.round_number DESC LIMIT 1
         ) latest_round ON TRUE
         LEFT JOIN companies.company c ON c.id = o.bidder_company_id
         LEFT JOIN core.tenants t ON t.id = o.bidder_tenant_id
         LEFT JOIN companies.company_units bidder_unit ON bidder_unit.unit_uuid = o.bidder_company_unit_uuid
         WHERE o.rfq_id = $1::uuid
         ORDER BY CASE WHEN o.status = 'SUBMITTED' THEN 0 ELSE 1 END, o.submitted_at DESC`,
        [rfqId],
      ),
    ]);

    if (!offers.length) return { rfq, offers: [] };
    const offerIds = offers.map((offer: any) => offer.id);
    const [items, attachments] = await Promise.all([
      this.dataSource.query(
        `SELECT id, offer_id, rfq_item_id, item_name, quantity, unit_name, unit_price, line_total, sort_order,
                catalog_product_id, catalog_product_unit_id, catalog_product_name, catalog_brand_name, catalog_product_image_url
         FROM marketplace.rfq_offer_items WHERE offer_id = ANY($1::uuid[]) ORDER BY offer_id, sort_order, id`,
        [offerIds],
      ),
      this.dataSource.query(
        `SELECT id, offer_id, rfq_item_id, file_kind, original_name, file_url, mime_type, size_bytes, created_at
         FROM marketplace.rfq_offer_attachments WHERE offer_id = ANY($1::uuid[]) ORDER BY offer_id, created_at, id`,
        [offerIds],
      ),
    ]);
    return {
      rfq,
      offers: offers.map((offer: any) => {
        const originalItems = items.filter((item: any) => String(item.offer_id) === String(offer.id));
        let negotiatedItems: any[] = [];
        if (Array.isArray(offer.latest_round_items)) negotiatedItems = offer.latest_round_items;
        else if (typeof offer.latest_round_items === "string") {
          try {
            const parsed = JSON.parse(offer.latest_round_items);
            if (Array.isArray(parsed)) negotiatedItems = parsed;
          } catch { /* Ignore malformed legacy negotiation snapshots; keep the original quote visible. */ }
        }
        const hasNegotiation = offer.latest_round_number != null;
        const {
          latest_round_items: _latestRoundItems,
          initial_offer_price, initial_ppn_rate, initial_ppn_amount, initial_grand_total,
          initial_duration_days, initial_valid_until, initial_message,
          latest_round_number, latest_round_status, latest_round_proposer_type,
          latest_round_at, latest_round_accepted_at,
          ...currentOffer
        } = offer;
        return {
          ...currentOffer,
          pricing_source: hasNegotiation ? "NEGOTIATION" : "INITIAL_OFFER",
          negotiation: hasNegotiation ? {
            round_number: Number(latest_round_number),
            status: latest_round_status,
            proposer_type: latest_round_proposer_type,
            created_at: latest_round_at,
            accepted_at: latest_round_accepted_at,
          } : null,
          initial_offer: {
            offer_price: initial_offer_price,
            ppn_rate: initial_ppn_rate,
            ppn_amount: initial_ppn_amount,
            grand_total: initial_grand_total,
            duration_days: initial_duration_days,
            valid_until: initial_valid_until,
            message: initial_message,
            items: originalItems,
          },
          items: hasNegotiation ? negotiatedItems.map((item: any, index: number) => {
            const source = originalItems.find((line: any) => String(line.rfq_item_id) === String(item.rfq_item_id ?? item.id));
            return {
              ...source,
              ...item,
              id: String(item.id ?? item.rfq_item_id ?? `${offer.id}-${index + 1}`),
              catalog_product_id: item.catalog_product_id ?? source?.catalog_product_id ?? null,
              catalog_product_unit_id: item.catalog_product_unit_id ?? source?.catalog_product_unit_id ?? null,
              catalog_product_name: item.catalog_product_name ?? source?.catalog_product_name ?? null,
              catalog_brand_name: item.catalog_brand_name ?? source?.catalog_brand_name ?? null,
              catalog_product_image_url: item.catalog_product_image_url ?? source?.catalog_product_image_url ?? null,
            };
          }) : originalItems,
          attachments: attachments.filter((attachment: any) => String(attachment.offer_id) === String(offer.id)),
        };
      }),
    };
  }

  private async negotiationContext(rfqId: string, offerId: string, user: any) {
    const rows = await this.dataSource.query(
      `SELECT r.id AS rfq_id, r.company_id, r.tenant_id, r.created_by AS rfq_created_by,
              r.title, r.internal_reference, r.procurement_method, r.status AS rfq_status,
              r.tax_treatment, r.submission_deadline,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name,
              o.id AS offer_id, o.bidder_company_id, o.bidder_tenant_id, o.submitted_by,
              o.bidder_name, o.offer_price, o.ppn_rate, o.ppn_amount, o.grand_total,
              o.duration_days, o.valid_until, o.message AS offer_message, o.status AS offer_status,
              o.submitted_at, o.updated_at,
              CASE WHEN o.bidder_company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS bidder_type,
              COALESCE(NULLIF(bc.company_name, ''), NULLIF(bt.nama, ''), o.bidder_name) AS bidder_display_name,
              COALESCE(bc.company_logo, bt.logo_url) AS bidder_logo_url
       FROM marketplace.rfqs r
       JOIN marketplace.rfq_offers o ON o.rfq_id = r.id AND o.id = $2::uuid
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN companies.company bc ON bc.id = o.bidder_company_id
       LEFT JOIN core.tenants bt ON bt.id = o.bidder_tenant_id
       WHERE r.id = $1::uuid`,
      [rfqId, offerId],
    );
    const context = rows[0];
    if (!context) throw new NotFoundException("RFQ atau penawaran tidak ditemukan.");
    if (context.procurement_method !== "nego") throw new BadRequestException("Ruang negosiasi hanya tersedia untuk RFQ dengan metode Negosiasi.");

    const companyId = String(user?.company_id ?? "");
    const tenantId = String(user?.tenant_id ?? user?.tenantId ?? "");
    const isOwner = Boolean(
      (context.company_id && companyId === String(context.company_id) && this.hasModeRole(user, "company"))
      || (context.tenant_id && tenantId === String(context.tenant_id) && this.hasModeRole(user, "tenant")),
    );
    const isBidder = Boolean(
      (context.bidder_company_id && companyId === String(context.bidder_company_id) && this.hasModeRole(user, "company"))
      || (context.bidder_tenant_id && tenantId === String(context.bidder_tenant_id) && this.hasModeRole(user, "tenant")),
    );
    if (!isOwner && !isBidder) throw new ForbiddenException("Ruang negosiasi hanya dapat diakses pemilik RFQ dan supplier yang mengajukan penawaran.");

    const [rfqItems, offerItems, attachments, rounds, conversation] = await Promise.all([
      this.dataSource.query(
        `SELECT id, name, item_type, brand_name, quantity, unit_name, sort_order, product_image_url
         FROM marketplace.rfq_items WHERE rfq_id = $1::uuid ORDER BY sort_order, id`,
        [rfqId],
      ),
      this.dataSource.query(
        `SELECT id, rfq_item_id, item_name, quantity, unit_name, unit_price, line_total, sort_order
         FROM marketplace.rfq_offer_items WHERE offer_id = $1::uuid ORDER BY sort_order, id`,
        [offerId],
      ),
      this.dataSource.query(
        `SELECT id, rfq_item_id, file_kind, original_name, file_url, mime_type
         FROM marketplace.rfq_offer_attachments WHERE offer_id = $1::uuid ORDER BY created_at, id`,
        [offerId],
      ),
      this.dataSource.query(
        `SELECT round.id, round.round_number, round.proposer_type, round.total_amount, round.ppn_rate,
                round.ppn_amount, round.grand_total, round.duration_days, round.valid_until,
                round.message, round.items_json, round.status, round.created_at,
                round.accepted_by, round.accepted_at,
                COALESCE(NULLIF(accepted_user.nama, ''), NULLIF(accepted_user.email, '')) AS accepted_by_user_name
         FROM marketplace.rfq_negotiation_rounds round
         LEFT JOIN core.users accepted_user ON accepted_user.id = round.accepted_by
         WHERE round.rfq_id = $1::uuid AND round.offer_id = $2::uuid
         ORDER BY round.round_number DESC`,
        [rfqId, offerId],
      ),
      this.dataSource.query(
        `SELECT id FROM marketplace.conversations
         WHERE type = 'rfq_negotiation' AND rfq_id = $1::uuid AND rfq_offer_id = $2::uuid
         LIMIT 1`,
        [rfqId, offerId],
      ),
    ]);
    return {
      rfq: {
        id: context.rfq_id, title: context.title, internal_reference: context.internal_reference,
        procurement_method: context.procurement_method, status: context.rfq_status,
        submission_deadline: context.submission_deadline, owner_name: context.owner_name,
      },
      offer: {
        id: context.offer_id, bidder_type: context.bidder_type, bidder_display_name: context.bidder_display_name,
        bidder_logo_url: context.bidder_logo_url, bidder_name: context.bidder_name,
        offer_price: context.offer_price, ppn_rate: context.ppn_rate, ppn_amount: context.ppn_amount,
        grand_total: context.grand_total, duration_days: context.duration_days, valid_until: context.valid_until,
        message: context.offer_message, status: context.offer_status, submitted_at: context.submitted_at,
        updated_at: context.updated_at, items: offerItems, attachments,
      },
      items: rfqItems,
      rounds: rounds.map((round: any) => ({
        ...round,
        proposer_name: round.proposer_type === "OWNER" ? context.owner_name : context.bidder_display_name,
        accepted_party_name: round.proposer_type === "OWNER" ? context.bidder_display_name : context.owner_name,
        items: round.items_json,
      })),
      conversation_id: conversation[0]?.id ?? null,
      is_owner: isOwner,
      current_user_id: String(user?.id ?? ""),
      tax_treatment: context.tax_treatment,
      _access: {
        rfqCreatedBy: context.rfq_created_by ? String(context.rfq_created_by) : null,
        ownerCompanyId: context.company_id ? String(context.company_id) : null,
        ownerTenantId: context.tenant_id ? String(context.tenant_id) : null,
        bidderCompanyId: context.bidder_company_id ? String(context.bidder_company_id) : null,
        bidderTenantId: context.bidder_tenant_id ? String(context.bidder_tenant_id) : null,
        bidderUserId: String(context.submitted_by),
      },
    };
  }

  async getNegotiation(rfqId: string, offerId: string, user: any) {
    const context = await this.negotiationContext(rfqId, offerId, user);
    await this.ensureAcceptedNegotiationNotifications(context, rfqId, offerId, String(user?.id ?? ""));
    const { _access, ...response } = context;
    return response;
  }

  private async ensureAcceptedNegotiationNotifications(context: any, rfqId: string, offerId: string, currentUserId: string) {
    const acceptedRound = context.rounds?.find((round: any) => round.status === "ACCEPTED");
    if (!acceptedRound) return;

    const ownerUrl = context._access.ownerCompanyId
      ? "/dashboard/rfq-center/negosiasi"
      : `/dashboard/${encodeURIComponent(context._access.ownerTenantId ?? "")}/rfq-center/negosiasi`;
    const bidderUrl = context._access.bidderCompanyId
      ? "/dashboard/rfq-center/negosiasi"
      : `/dashboard/${encodeURIComponent(context._access.bidderTenantId ?? "")}/rfq-center/negosiasi`;
    const query = `?rfqId=${encodeURIComponent(rfqId)}&offerId=${encodeURIComponent(offerId)}`;
    const notificationTargets = [
      { id: context._access.rfqCreatedBy, url: `${ownerUrl}${query}` },
      { id: context._access.bidderUserId, url: `${bidderUrl}${query}` },
      { id: currentUserId, url: `${context.is_owner ? ownerUrl : bidderUrl}${query}` },
    ].filter((target: any) => target.id);
    const uniqueTargets = new Map<string, { id: string; url: string }>(notificationTargets.map((target: any) => [String(target.id), { id: String(target.id), url: target.url }]));
    if (uniqueTargets.size === 0) return;

    const existing = await this.dataSource.query(
      `SELECT user_id::text AS user_id FROM core.notifications
       WHERE ref_id::text = $1 AND ref_type = 'rfq_negotiation_accepted'
         AND user_id = ANY($2::uuid[])`,
      [offerId, [...uniqueTargets.keys()]],
    );
    const notified = new Set(existing.map((row: any) => String(row.user_id)));
    const acceptedPartyName = acceptedRound.proposer_type === "OWNER" ? context.offer.bidder_display_name : context.rfq.owner_name;
    await Promise.all([...uniqueTargets.values()]
      .filter((target) => !notified.has(target.id))
      .map((target) => this.notifications.notifyUser(target.id, "transaksi", {
        title: "Kesepakatan negosiasi disetujui",
        message: `${acceptedPartyName} menyetujui revisi penawaran RFQ ${context.rfq.internal_reference}.`,
        ref_id: offerId,
        ref_type: "rfq_negotiation_accepted",
        url: target.url,
      })));
  }

  async createNegotiationRound(rfqId: string, offerId: string, user: any, body: any) {
    const context = await this.negotiationContext(rfqId, offerId, user);
    if (["WITHDRAWN", "REJECTED"].includes(String(context.offer.status).toUpperCase())) {
      throw new BadRequestException("Penawaran ini sudah ditarik atau ditolak dan tidak dapat dinegosiasikan.");
    }
    const message = String(body?.message ?? "").trim();
    const duration = Number(body?.duration_days);
    const validUntil = String(body?.valid_until ?? "").trim();
    const ppnRate = Number(String(body?.ppn_rate ?? context.offer.ppn_rate ?? "0").replace(",", "."));
    const proposedItems = Array.isArray(body?.items) ? body.items : [];
    if (!Number.isInteger(duration) || duration < 1) throw new BadRequestException("Jangka waktu negosiasi minimal 1 hari.");
    if (!Number.isFinite(ppnRate) || ppnRate < 0 || ppnRate > 100) throw new BadRequestException("Persentase PPN harus di antara 0% dan 100%.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) throw new BadRequestException("Masa berlaku penawaran revisi wajib diisi.");
    const validUntilDate = new Date(`${validUntil}T00:00:00+07:00`);
    const todayJakarta = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
    if (!Number.isFinite(validUntilDate.getTime()) || validUntil < todayJakarta) {
      throw new BadRequestException("Masa berlaku penawaran revisi tidak boleh sudah lewat.");
    }
    if (message.length < 5 || message.length > 5000) throw new BadRequestException("Catatan negosiasi harus berisi 5–5000 karakter.");
    if (proposedItems.length !== context.items.length) throw new BadRequestException("Harga negosiasi harus diisi untuk seluruh item RFQ.");

    const offerItemByRfqId = new Map(context.offer.items.map((item: any) => [String(item.rfq_item_id), item]));
    const negotiatedItems = context.items.map((item: any, index: number) => {
      const proposed = proposedItems.find((row: any) => String(row?.rfq_item_id ?? "") === String(item.id));
      const price = Number(proposed?.unit_price);
      const quote = offerItemByRfqId.get(String(item.id)) as any;
      if (!quote || !Number.isFinite(price) || price <= 0) throw new BadRequestException(`Harga negosiasi item ${index + 1} tidak valid.`);
      const quantity = Number(quote.quantity ?? item.quantity);
      return {
        rfq_item_id: String(item.id), item_name: String(item.name), quantity,
        unit_name: String(quote.unit_name ?? item.unit_name), original_unit_price: Number(quote.unit_price),
        unit_price: price, line_total: Number((quantity * price).toFixed(2)),
      };
    });
    const total = Number(negotiatedItems.reduce((sum: number, item: any) => sum + item.line_total, 0).toFixed(2));
    const ppnAmount = Number((total * ppnRate / 100).toFixed(2));
    const grandTotal = Number((total + ppnAmount).toFixed(2));
    const proposerType = context.is_owner ? "OWNER" : "SUPPLIER";

    const created = await this.dataSource.transaction(async (manager) => {
      await manager.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`rfq-negotiation:${offerId}`]);
      const latestRows = await manager.query(
        `SELECT round_number, proposer_type, status
         FROM marketplace.rfq_negotiation_rounds
         WHERE offer_id = $1::uuid
         ORDER BY round_number DESC LIMIT 1 FOR UPDATE`,
        [offerId],
      );
      const latest = latestRows[0];
      if (context.offer.status === "ACCEPTED" || latest?.status === "ACCEPTED") {
        throw new BadRequestException("Kesepakatan sudah disetujui. Revisi negosiasi tidak dapat ditambahkan.");
      }
      if (latest?.status === "PROPOSED" && latest.proposer_type === proposerType) {
        throw new BadRequestException("Tunggu tanggapan pihak lain sebelum mengirim revisi berikutnya.");
      }
      const roundNumber = Number(latest?.round_number ?? 0) + 1;
      await manager.query(
        `UPDATE marketplace.rfq_negotiation_rounds SET status = 'SUPERSEDED'
         WHERE offer_id = $1::uuid AND status = 'PROPOSED'`,
        [offerId],
      );
      const rows = await manager.query(
        `INSERT INTO marketplace.rfq_negotiation_rounds
          (rfq_id, offer_id, round_number, proposer_type, created_by, total_amount, ppn_rate,
           ppn_amount, grand_total, duration_days, valid_until, message, items_json, status)
         VALUES ($1::uuid, $2::uuid, $3, $4, $5::uuid, $6, $7, $8, $9, $10, $11::date, $12, $13::jsonb, 'PROPOSED')
         RETURNING id, round_number, proposer_type, total_amount, ppn_rate, ppn_amount,
                   grand_total, duration_days, valid_until, message, items_json, status, created_at`,
        [rfqId, offerId, roundNumber, proposerType, user.id, total, ppnRate, ppnAmount, grandTotal, duration, validUntil, message, JSON.stringify(negotiatedItems)],
      );
      return { ...rows[0], items: negotiatedItems };
    });

    const recipientId = context.is_owner ? context._access.bidderUserId : context._access.rfqCreatedBy;
    if (recipientId && recipientId !== String(user?.id ?? "")) {
      const destination = context.is_owner
        ? context._access.bidderCompanyId
          ? "/dashboard/rfq-center/negosiasi"
          : `/dashboard/${encodeURIComponent(context._access.bidderTenantId ?? "")}/rfq-center/negosiasi`
        : context._access.ownerCompanyId
          ? "/dashboard/rfq-center/negosiasi"
          : `/dashboard/${encodeURIComponent(context._access.ownerTenantId ?? "")}/rfq-center/negosiasi`;
      try {
        await this.notifications.notifyUser(recipientId, "chat", {
          title: "Penawaran negosiasi diperbarui",
          message: `${context.is_owner ? context.rfq.owner_name : context.offer.bidder_display_name} mengirim revisi untuk RFQ ${context.rfq.internal_reference}.`,
          ref_id: offerId,
          ref_type: "rfq_negotiation",
          url: `${destination}?rfqId=${encodeURIComponent(rfqId)}&offerId=${encodeURIComponent(offerId)}`,
        });
      } catch { /* Do not fail a saved negotiation round if notification delivery fails. */ }
    }
    return { message: "Revisi penawaran berhasil dikirim.", round: created };
  }

  async acceptNegotiationRound(rfqId: string, offerId: string, user: any) {
    const context = await this.negotiationContext(rfqId, offerId, user);
    if (["WITHDRAWN", "REJECTED"].includes(String(context.offer.status).toUpperCase())) {
      throw new BadRequestException("Penawaran ini sudah ditarik atau ditolak dan tidak dapat disetujui.");
    }
    const acceptedBy = context.is_owner ? "OWNER" : "SUPPLIER";
    const result = await this.dataSource.transaction(async (manager) => {
      await manager.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`rfq-negotiation:${offerId}`]);
      const rows = await manager.query(
        `SELECT id, round_number, proposer_type, status, grand_total
         FROM marketplace.rfq_negotiation_rounds
         WHERE offer_id = $1::uuid
         ORDER BY round_number DESC LIMIT 1 FOR UPDATE`,
        [offerId],
      );
      const latest = rows[0];
      if (!latest) throw new BadRequestException("Belum ada revisi penawaran yang dapat disetujui.");
      if (latest.status !== "PROPOSED") throw new BadRequestException("Revisi terbaru sudah tidak menunggu persetujuan.");
      if (latest.proposer_type === acceptedBy) {
        throw new ForbiddenException("Anda tidak dapat menyetujui revisi yang Anda kirim sendiri.");
      }
      const updated = await manager.query(
        `UPDATE marketplace.rfq_negotiation_rounds
         SET status = 'ACCEPTED', accepted_by = $2::uuid, accepted_at = now()
         WHERE id = $1::uuid AND status = 'PROPOSED'
         RETURNING id, round_number, proposer_type, status, grand_total, ppn_rate,
                   ppn_amount, duration_days, valid_until, message, items_json, created_at,
                   accepted_by, accepted_at`,
        [latest.id, user.id],
      );
      if (!updated.length) throw new BadRequestException("Revisi sudah diproses oleh pihak lain.");
      await manager.query(
        `UPDATE marketplace.rfq_offers SET status = 'ACCEPTED', updated_at = now()
         WHERE id = $1::uuid`,
        [offerId],
      );
      return { ...updated[0], items: updated[0].items_json };
    });

    const refreshedContext = await this.negotiationContext(rfqId, offerId, user);
    await this.ensureAcceptedNegotiationNotifications(refreshedContext, rfqId, offerId, String(user?.id ?? ""));
    await this.ensureContractDocument(refreshedContext, rfqId, offerId);
    return { message: "Revisi penawaran berhasil disetujui.", round: result };
  }

  private async ensureContractDocument(context: any, rfqId: string, offerId: string) {
    const existing = await this.dataSource.query(
      `SELECT id, template_version, spk_number, spk_date FROM marketplace.rfq_spk_documents WHERE offer_id = $1::uuid LIMIT 1`,
      [offerId],
    );
    if (existing.length && Number(existing[0].template_version) >= 5 && existing[0].spk_number && existing[0].spk_date) return existing[0].id;

    const accepted = context.rounds?.find((round: any) => round.status === "ACCEPTED");
    if (!accepted) throw new BadRequestException("Dokumen SPK hanya dapat dibuat dari revisi yang disetujui.");
    const [parties] = await this.dataSource.query(
      `SELECT r.internal_reference, r.title, r.scope, r.technical_specification,
              r.payment_scheme, r.address_line, r.postal_code, r.duration_days AS rfq_duration_days,
              r.tax_treatment, r.company_id, r.tenant_id, r.created_at AS rfq_created_at,
              r.published_at, r.procurement_method, r.procurement_type, o.submitted_at AS offer_submitted_at,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Pihak Pertama') AS owner_name,
              COALESCE(NULLIF(c.company_address, ''), NULLIF(t.alamat_detail, ''), NULLIF(t.alamat, '')) AS owner_address,
              COALESCE(NULLIF(op.name, ''), '') AS province_name,
              COALESCE(NULLIF(ok.name, ''), '') AS city_name,
              COALESCE(NULLIF(bc.company_name, ''), NULLIF(bt.nama, ''), o.bidder_name, 'Pihak Kedua') AS bidder_name,
              COALESCE(NULLIF(bc.company_address, ''), NULLIF(bt.alamat_detail, ''), NULLIF(bt.alamat, '')) AS bidder_address
       FROM marketplace.rfqs r
       JOIN marketplace.rfq_offers o ON o.rfq_id = r.id AND o.id = $2::uuid
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN companies.company bc ON bc.id = o.bidder_company_id
       LEFT JOIN core.tenants bt ON bt.id = o.bidder_tenant_id
       LEFT JOIN wilayah.provinsi op ON op.id::text = r.province_id
       LEFT JOIN wilayah.kabupaten ok ON ok.id::text = r.city_id
       WHERE r.id = $1::uuid`,
      [rfqId, offerId],
    );
    if (!parties) throw new NotFoundException("Data para pihak untuk SPK tidak ditemukan.");

    const [rfqDocuments, offerDocuments] = await Promise.all([
      this.dataSource.query(
        `SELECT original_name FROM marketplace.rfq_attachments
         WHERE rfq_id = $1::uuid AND file_kind = 'document' ORDER BY created_at, id`,
        [rfqId],
      ),
      this.dataSource.query(
        `SELECT original_name FROM marketplace.rfq_offer_attachments
         WHERE offer_id = $1::uuid AND file_kind = 'document' ORDER BY created_at, id`,
        [offerId],
      ),
    ]);

    const creatorRows = await this.dataSource.query(
      `SELECT COALESCE(NULLIF(nama, ''), NULLIF(email, ''), 'Perwakilan pihak') AS name
       FROM core.users WHERE id = $1::uuid LIMIT 1`,
      [accepted.created_by],
    );
    const creatorName = creatorRows[0]?.name ?? "Perwakilan pihak";
    const acceptedName = accepted.accepted_by_user_name || "Perwakilan pihak";
    const acceptedItems = Array.isArray(accepted.items)
      ? accepted.items
      : Array.isArray(accepted.items_json) ? accepted.items_json : [];
    const rfqItemsById = new Map((context.items ?? []).map((item: any) => [String(item.id), item]));
    const items = acceptedItems.map((item: any) => {
      const source = rfqItemsById.get(String(item.rfq_item_id)) as any;
      return { ...item, brand_name: source?.brand_name ?? null, item_type: source?.item_type ?? null };
    });
    const acceptedAt = accepted.accepted_at ?? accepted.created_at;
    const spkDate = existing[0]?.spk_date ?? acceptedAt;
    const spkYear = new Date(spkDate).toLocaleDateString("en-CA", { year: "numeric", timeZone: "Asia/Jakarta" });
    const spkNumber = existing[0]?.spk_number ?? `SPK/ARUNA/${spkYear}/${String(accepted.id).replace(/-/g, "").slice(0, 12).toUpperCase()}`;
    const fileName = `${spkNumber.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
    const pdf = await this.buildRFQContractPdf({
      parties, accepted: { ...accepted, accepted_at: spkDate }, items, creatorName, acceptedName, fileName, spkNumber,
      negotiationRounds: context.rounds ?? [],
      attachments: [
        ...rfqDocuments.map((row: any) => ({ source: "Dokumen RFQ", name: row.original_name })),
        ...offerDocuments.map((row: any) => ({ source: "Dokumen penawaran", name: row.original_name })),
      ].filter((attachment: any) => String(attachment.name ?? "").trim()),
    });
    if (existing.length) {
      await this.dataSource.query(
        `UPDATE marketplace.rfq_spk_documents
         SET accepted_round_id = $2::uuid, spk_number = $5, spk_date = $6,
             file_name = $3, pdf_data = $4, template_version = 5, generated_at = now()
         WHERE id = $1::uuid`,
        [existing[0].id, accepted.id, fileName, pdf, spkNumber, spkDate],
      );
      return existing[0].id;
    }
    const saved = await this.dataSource.query(
      `INSERT INTO marketplace.rfq_spk_documents
         (rfq_id, offer_id, accepted_round_id, spk_number, spk_date, file_name, pdf_data, template_version)
       VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, 5)
       ON CONFLICT (offer_id) DO NOTHING
       RETURNING id`,
      [rfqId, offerId, accepted.id, spkNumber, spkDate, fileName, pdf],
    );
    if (saved.length) return saved[0].id;
    const raced = await this.dataSource.query(
      `SELECT id FROM marketplace.rfq_spk_documents WHERE offer_id = $1::uuid LIMIT 1`,
      [offerId],
    );
    return raced[0]?.id ?? null;
  }

  private async buildRFQContractPdf(input: {
    parties: any; accepted: any; items: any[]; creatorName: string; acceptedName: string; fileName: string; spkNumber: string;
    negotiationRounds: any[]; attachments: Array<{ source: string; name: string }>;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("error", reject);
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 96;
      const navy = "#14243A";
      const blue = "#2457A7";
      const muted = "#64748B";
      const line = "#DCE3EC";
      const text = (value: unknown) => String(value ?? "-").trim() || "-";
      const spkDateValue = new Date(input.accepted.accepted_at ?? input.accepted.created_at);
      const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
      const localDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" }).format(spkDateValue);
      const [spkYear, spkMonth, spkDay] = localDate.split("-").map(Number);
      const executionStart = new Date(Date.UTC(spkYear, spkMonth - 1, spkDay));
      const executionEnd = new Date(Date.UTC(spkYear, spkMonth - 1, spkDay + Math.max(1, Number(input.accepted.duration_days ?? 1))));
      const formatExecutionDate = (date: Date) => date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      const heading = (label: string) => {
        doc.x = 48;
        doc.moveDown(0.8);
        const titleY = doc.y;
        doc.font("Helvetica-Bold").fontSize(10).fillColor(blue).text(label.toUpperCase(), 48, titleY, { width: contentWidth, align: "left", characterSpacing: 0.45 });
        const y = doc.y + 5;
        doc.moveTo(48, y).lineTo(pageWidth - 48, y).lineWidth(0.7).strokeColor(line).stroke();
        doc.y = y + 11;
        doc.x = 48;
      };
      const labelValue = (label: string, value: unknown) => {
        const y = doc.y;
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor(muted).text(label, 50, y, { width: 128, align: "left" });
        doc.font("Helvetica").fontSize(9).fillColor(navy).text(text(value), 185, y, { width: contentWidth - 137, align: "left", lineGap: 2 });
        doc.y = Math.max(doc.y, y + 12) + 7;
        doc.x = 48;
      };
      const ensureSpace = (height: number) => {
        if (doc.y + height > doc.page.height - 70) doc.addPage();
      };

      // A4 title band with a restrained corporate palette.
      doc.save().rect(0, 0, pageWidth, 116).fill(navy).restore();
      doc.save().rect(48, 32, 4, 54).fill("#D6A84F").restore();
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#B9C8DA").text("ARUNA  /  RFQ CENTER", 64, 34, { characterSpacing: 1.4 });
      doc.font("Helvetica-Bold").fontSize(19).fillColor("#FFFFFF").text("SURAT PERINTAH KERJA", 64, 52, { width: contentWidth - 16 });
      doc.font("Helvetica").fontSize(9).fillColor("#DCE6F2").text("Kesepakatan pengadaan berdasarkan persetujuan elektronik", 64, 81);
      doc.y = 132;
      doc.font("Helvetica-Bold").fontSize(9).fillColor(muted).text("NOMOR SPK", 48, doc.y);
      doc.font("Helvetica-Bold").fontSize(11).fillColor(navy).text(input.spkNumber, 48, doc.y + 4);
      doc.font("Helvetica").fontSize(8).fillColor(muted).text(`Diterbitkan ${dateFormatter.format(spkDateValue)}`, pageWidth - 190, 132, { width: 142, align: "right" });
      doc.y = 172;

      heading("Para pihak");
      const partiesCardY = doc.y;
      doc.roundedRect(48, partiesCardY, contentWidth, 91, 9).fillAndStroke("#F5F8FC", line);
      const partyY = partiesCardY + 12;
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK PERTAMA · PEMBERI KERJA", 60, partyY, { width: 220 });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(text(input.parties.owner_name), 60, partyY + 16, { width: 220 });
      if (input.parties.owner_address) doc.font("Helvetica").fontSize(8).fillColor(muted).text(String(input.parties.owner_address), 60, partyY + 32, { width: 220, height: 38, lineGap: 2 });
      doc.moveTo(294, partyY).lineTo(294, partyY + 65).lineWidth(0.7).strokeColor(line).stroke();
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK KEDUA · PENYEDIA", 310, partyY, { width: 220 });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(text(input.parties.bidder_name), 310, partyY + 16, { width: 220 });
      if (input.parties.bidder_address) doc.font("Helvetica").fontSize(8).fillColor(muted).text(String(input.parties.bidder_address), 310, partyY + 32, { width: 220, height: 38, lineGap: 2 });
      doc.y = partiesCardY + 105;
      doc.x = 48;

      heading("Dasar penerbitan dan dokumen kesepakatan");
      const method = String(input.parties.procurement_method ?? "").toLowerCase();
      const methodLabel = method === "nego" || method === "negosiasi"
        ? "Negosiasi"
        : method === "tender"
          ? "Tender"
          : ["langsung", "direct", "penunjukan_langsung", "penunjukan langsung"].includes(method)
            ? "Pemilihan langsung"
            : text(input.parties.procurement_method);
      labelValue("Nomor dan judul RFQ", `${text(input.parties.internal_reference)} · ${text(input.parties.title)}`);
      labelValue("Tanggal SPK", dateFormatter.format(spkDateValue));
      labelValue("Tanggal RFQ", new Date(input.parties.published_at ?? input.parties.rfq_created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }));
      labelValue("Metode pemilihan", methodLabel);
      labelValue("Tanggal penawaran", new Date(input.parties.offer_submitted_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }));
      if (method === "nego" || method === "negosiasi") {
        const rounds = [...input.negotiationRounds].sort((a, b) => Number(a.round_number) - Number(b.round_number));
        if (rounds.length) {
          doc.font("Helvetica-Bold").fontSize(8).fillColor(navy).text("Riwayat negosiasi:", 50);
          rounds.forEach((round) => {
            const date = new Date(round.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
            const state = round.status === "ACCEPTED" ? "disetujui" : round.status === "SUPERSEDED" ? "diperbarui pada putaran berikutnya" : "diajukan";
            doc.moveDown(0.3).font("Helvetica").fontSize(8).fillColor(navy).text(
              `Putaran ${round.round_number} · ${round.proposer_name || (round.proposer_type === "OWNER" ? input.parties.owner_name : input.parties.bidder_name)} · ${idr(round.grand_total)} · ${state} (${date})`,
              50, doc.y, { width: contentWidth - 4, align: "left", lineGap: 2 },
            );
          });
        }
      } else if (["langsung", "direct", "penunjukan_langsung", "penunjukan langsung"].includes(method)) {
        doc.moveDown(0.3).font("Helvetica").fontSize(8.5).fillColor(navy).text("Kesepakatan ini didasarkan pada penawaran yang dipilih dan disetujui para pihak; tidak terdapat tahapan negosiasi harga.", 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      } else if (method === "tender") {
        doc.moveDown(0.3).font("Helvetica").fontSize(8.5).fillColor(navy).text("Kesepakatan ini diterbitkan berdasarkan hasil pemilihan penyedia melalui proses tender dan penawaran yang ditetapkan oleh Pihak Pertama.", 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      } else {
        doc.moveDown(0.3).font("Helvetica").fontSize(8.5).fillColor(navy).text("Kesepakatan ini diterbitkan berdasarkan dokumen RFQ dan penawaran yang telah disetujui para pihak.", 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      }

      heading("Ketentuan pekerjaan");
      labelValue("Nama pekerjaan", input.parties.title);
      labelValue("Lokasi pelaksanaan", [input.parties.address_line, input.parties.city_name, input.parties.province_name, input.parties.postal_code].filter(Boolean).join(", "));
      labelValue("Tanggal mulai pelaksanaan", formatExecutionDate(executionStart));
      labelValue("Target selesai", formatExecutionDate(executionEnd));
      labelValue("Jangka waktu", `${input.accepted.duration_days} hari sejak tanggal SPK diterbitkan`);
      if (input.parties.payment_scheme) labelValue("Skema pembayaran", formatPaymentScheme(input.parties.payment_scheme));

      heading("Pasal 1 · Ruang lingkup pekerjaan");
      doc.font("Helvetica-Bold").fontSize(8).fillColor(navy).text("Ruang lingkup", 50);
      doc.moveDown(0.45).font("Helvetica").fontSize(9).fillColor(navy).text(text(input.parties.scope), 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      if (input.parties.technical_specification) {
        doc.moveDown(0.8).font("Helvetica-Bold").fontSize(8).fillColor(navy).text("Spesifikasi teknis", 50, doc.y, { width: contentWidth, align: "left" });
        doc.moveDown(0.45).font("Helvetica").fontSize(9).fillColor(navy).text(text(input.parties.technical_specification), 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      }

      // Keep the section title, table headings, and first item together.
      ensureSpace(132);
      heading("Pasal 2 · Rincian pekerjaan dan nilai SPK");
      const columns = [26, 194, 58, 105, 116];
      const x = [48, 74, 268, 326, 431];
      const drawTableHeader = () => {
        const y = doc.y;
        doc.roundedRect(48, y, contentWidth, 25, 4).fill(navy);
        const names = ["No.", "Uraian kebutuhan", "Jumlah", "Harga satuan", "Jumlah harga"];
        names.forEach((name, i) => doc.font("Helvetica-Bold").fontSize(7.5).fillColor("#FFFFFF").text(name, x[i] + 5, y + 8, { width: columns[i] - 10, align: i >= 2 ? "right" : "left" }));
        doc.y = y + 31;
        doc.x = 48;
      };
      drawTableHeader();
      (input.items.length ? input.items : []).forEach((item: any, index: number) => {
        const description = `${text(item.item_name)}${item.brand_name ? ` · Merek: ${item.brand_name}` : ""}${item.item_type ? ` · ${item.item_type}` : ""}`;
        doc.font("Helvetica").fontSize(8.5);
        const rowHeight = Math.max(32, doc.heightOfString(description, { width: columns[1] - 12, lineGap: 2 }) + 12);
        ensureSpace(rowHeight + 31);
        if (doc.y < 90) drawTableHeader();
        const y = doc.y;
        doc.rect(48, y - 4, contentWidth, rowHeight).fill(index % 2 === 0 ? "#F5F8FC" : "#FFFFFF");
        const quantity = `${Number(item.quantity ?? 0).toLocaleString("id-ID")} ${text(item.unit_name)}`;
        const values = [String(index + 1), description, quantity, idr(item.unit_price), idr(item.line_total)];
        values.forEach((value, i) => doc.font("Helvetica").fontSize(8.5).fillColor(navy).text(value, x[i] + 5, y + 7, { width: columns[i] - 10, height: rowHeight - 10, align: i >= 2 ? "right" : "left", lineGap: 2 }));
        doc.y = y + rowHeight;
      });

      ensureSpace(100);
      const summaryX = 300;
      const valueX = 420;
      const summaryRow = (label: string, value: string, strong = false) => {
        doc.font(strong ? "Helvetica-Bold" : "Helvetica").fontSize(strong ? 10 : 8.5).fillColor(strong ? blue : muted).text(label, summaryX, doc.y, { width: 115 });
        doc.font("Helvetica-Bold").fontSize(strong ? 11 : 8.5).fillColor(strong ? blue : navy).text(value, valueX, doc.y - (strong ? 12 : 10), { width: 127, align: "right" });
        doc.moveDown(strong ? 0.65 : 0.4);
      };
      summaryRow("Total penawaran", idr(input.accepted.total_amount));
      summaryRow(`PPN (${Number(input.accepted.ppn_rate ?? 0)}%)`, idr(input.accepted.ppn_amount));
      doc.moveTo(summaryX, doc.y).lineTo(pageWidth - 48, doc.y).lineWidth(0.8).strokeColor(line).stroke();
      doc.moveDown(0.5);
      summaryRow("GRAND TOTAL", idr(input.accepted.grand_total), true);
      doc.moveDown(0.2).font("Helvetica-Oblique").fontSize(8).fillColor(muted).text(`Terbilang: ${terbilang(Number(input.accepted.grand_total))} rupiah`, 48, doc.y, { width: contentWidth, align: "left" });

      if (input.attachments.length) {
        ensureSpace(90);
        heading("Dokumen pendukung terdaftar");
        input.attachments.forEach((attachment, index) => {
          ensureSpace(22);
          doc.font("Helvetica").fontSize(8.5).fillColor(navy).text(`${index + 1}. ${attachment.name}  ·  ${attachment.source}`, 48, doc.y, { width: contentWidth, align: "left", lineGap: 2 });
          doc.moveDown(0.3);
        });
      }

      ensureSpace(150);
      heading("Pasal 3 · Pernyataan dan persetujuan para pihak");
      const approvalTime = input.accepted.accepted_at
        ? new Date(input.accepted.accepted_at).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })
        : "Waktu persetujuan belum tercatat";
      doc.font("Helvetica").fontSize(8.5).fillColor(navy).text(
        `Para pihak menyatakan telah membaca dan menyetujui seluruh ketentuan dalam Surat Perintah Kerja ini. Dokumen diterbitkan berdasarkan RFQ dan penawaran yang disetujui. Pengusul penawaran final: ${input.creatorName} (${new Date(input.accepted.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}). Persetujuan pihak penerima tercatat atas nama ${input.acceptedName} (${approvalTime}).`,
        48, doc.y, { width: contentWidth, align: "justify", lineGap: 3 },
      );
      doc.moveDown(1.2);
      const signatureY = doc.y;
      doc.roundedRect(48, signatureY, 238, 92, 8).lineWidth(0.7).strokeColor(line).stroke();
      doc.roundedRect(310, signatureY, 238, 92, 8).lineWidth(0.7).strokeColor(line).stroke();
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK PERTAMA", 60, signatureY + 12);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(navy).text(text(input.parties.owner_name), 60, signatureY + 30, { width: 214 });
      doc.font("Helvetica").fontSize(7.5).fillColor(muted).text("Persetujuan elektronik tercatat pada sistem Aruna", 60, signatureY + 65, { width: 214 });
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK KEDUA", 322, signatureY + 12);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(navy).text(text(input.parties.bidder_name), 322, signatureY + 30, { width: 214 });
      doc.font("Helvetica").fontSize(7.5).fillColor(muted).text("Persetujuan elektronik tercatat pada sistem Aruna", 322, signatureY + 65, { width: 214 });
      doc.y = signatureY + 108;
      doc.font("Helvetica").fontSize(7).fillColor(muted).text("Dokumen digital ini memuat ringkasan kesepakatan RFQ yang tercatat pada platform Aruna. Simpan salinan ini sebagai acuan pelaksanaan pekerjaan.", 48, doc.y, { width: contentWidth, align: "center", lineGap: 2 });

      const pages = doc.bufferedPageRange();
      for (let page = 0; page < pages.count; page += 1) {
        doc.switchToPage(pages.start + page);
        const footerY = doc.page.height - 58;
        doc.save().moveTo(48, footerY - 7).lineTo(pageWidth - 48, footerY - 7).lineWidth(0.6).strokeColor(line).stroke().restore();
        doc.font("Helvetica").fontSize(7).fillColor(muted).text("ARUNA · Dokumen SPK", 48, footerY, { width: 300, lineBreak: false });
        doc.text(`Halaman ${page + 1} dari ${pages.count}`, pageWidth - 150, footerY, { width: 102, align: "right", lineBreak: false });
      }
      doc.end();
    });
  }

  async downloadRFQContract(rfqId: string, offerId: string, user: any) {
    const context = await this.negotiationContext(rfqId, offerId, user);
    if (!context.rounds.some((round: any) => round.status === "ACCEPTED")) {
      throw new BadRequestException("SPK belum tersedia karena revisi negosiasi belum disetujui.");
    }
    await this.ensureContractDocument(context, rfqId, offerId);
    const rows = await this.dataSource.query(
      `SELECT file_name, pdf_data FROM marketplace.rfq_spk_documents WHERE offer_id = $1::uuid LIMIT 1`,
      [offerId],
    );
    if (!rows.length) throw new NotFoundException("Dokumen SPK tidak ditemukan.");
    return { fileName: rows[0].file_name, buffer: Buffer.from(rows[0].pdf_data) };
  }

  async startNegotiationChat(rfqId: string, offerId: string, user: any) {
    const context = await this.negotiationContext(rfqId, offerId, user);
    const currentUserId = String(user?.id ?? "");
    const ownerUserId = context.is_owner ? currentUserId : context._access.rfqCreatedBy;
    const supplierUserId = context.is_owner ? context._access.bidderUserId : currentUserId;
    if (!ownerUserId || !supplierUserId || ownerUserId === supplierUserId) {
      throw new BadRequestException("Akun peserta negosiasi belum dapat dihubungkan ke percakapan.");
    }
    const result = await this.dataSource.transaction(async (manager) => {
      await manager.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`rfq-chat-context:${offerId}`]);
      const existing = await manager.query(
        `SELECT id FROM marketplace.conversations
         WHERE type = 'rfq_negotiation' AND rfq_id = $1::uuid AND rfq_offer_id = $2::uuid LIMIT 1`,
        [rfqId, offerId],
      );
      let conversationId = existing[0]?.id;
      if (!conversationId) {
        const rows = await manager.query(
          `INSERT INTO marketplace.conversations (type, buyer_id, seller_id, rfq_id, rfq_offer_id)
           VALUES ('rfq_negotiation', $1::uuid, $2::uuid, $3::uuid, $4::uuid)
           ON CONFLICT (rfq_offer_id) WHERE type = 'rfq_negotiation' AND rfq_offer_id IS NOT NULL DO NOTHING
           RETURNING id`,
          [ownerUserId, supplierUserId, rfqId, offerId],
        );
        conversationId = rows[0]?.id;
        if (!conversationId) {
          const concurrent = await manager.query(
            `SELECT id FROM marketplace.conversations
             WHERE type = 'rfq_negotiation' AND rfq_offer_id = $1::uuid LIMIT 1`,
            [offerId],
          );
          conversationId = concurrent[0]?.id;
        }
      }
      if (!conversationId) throw new BadRequestException("Ruang chat negosiasi gagal dibuat.");
      await manager.query(
        `INSERT INTO marketplace.conversation_participants (conversation_id, user_id)
         VALUES ($1::uuid, $2::uuid), ($1::uuid, $3::uuid)
         ON CONFLICT (conversation_id, user_id) DO NOTHING`,
        [conversationId, ownerUserId, supplierUserId],
      );
      const existingContextMessage = await manager.query(
        `SELECT id FROM marketplace.messages
         WHERE conversation_id = $1::uuid AND message_type = 'rfq_offer' AND is_deleted = false
         LIMIT 1`,
        [conversationId],
      );
      const createdContextMessage = existingContextMessage.length === 0;
      if (createdContextMessage) {
        const content = {
          kind: "rfq_offer",
          caption: "Ringkasan penawaran yang menjadi konteks percakapan ini.",
          rfq: {
            id: String(context.rfq.id),
            title: String(context.rfq.title ?? "RFQ"),
            reference: String(context.rfq.internal_reference ?? ""),
            owner_name: String(context.rfq.owner_name ?? "Penyelenggara RFQ"),
          },
          offer: {
            id: String(context.offer.id),
            bidder_name: String(context.offer.bidder_display_name ?? context.offer.bidder_name ?? "Supplier"),
            bidder_type: String(context.offer.bidder_type ?? ""),
            total: Number(context.offer.offer_price ?? 0),
            ppn_rate: Number(context.offer.ppn_rate ?? 0),
            ppn_amount: Number(context.offer.ppn_amount ?? 0),
            grand_total: Number(context.offer.grand_total ?? 0),
            duration_days: Number(context.offer.duration_days ?? 0),
            valid_until: context.offer.valid_until ?? null,
            submitted_at: context.offer.submitted_at ?? null,
          },
          items: context.offer.items.map((item: any, index: number) => ({
            number: index + 1,
            name: String(item.item_name ?? "Item"),
            quantity: Number(item.quantity ?? 0),
            unit: String(item.unit_name ?? ""),
            unit_price: Number(item.unit_price ?? 0),
            total: Number(item.line_total ?? 0),
          })),
        };
        await manager.query(
          `INSERT INTO marketplace.messages (conversation_id, sender_id, message_type, content, is_read, is_deleted)
           VALUES ($1::uuid, $2::uuid, 'rfq_offer', $3, false, false)`,
          [conversationId, currentUserId, JSON.stringify(content)],
        );
      }
      return { conversationId: String(conversationId), createdContextMessage };
    });
    const recipientId = context.is_owner ? supplierUserId : ownerUserId;
    if (result.createdContextMessage) {
      await this.notifications.notifyUser(recipientId, "chat", {
        title: "Percakapan penawaran RFQ dimulai",
        message: `Percakapan ini terkait penawaran ${context.rfq.internal_reference || context.rfq.title}.`,
        ref_id: offerId,
        ref_type: "rfq_negotiation",
        url: `/dashboard/chat?conversationId=${encodeURIComponent(result.conversationId)}`,
      });
    }
    return { conversation_id: result.conversationId, chat_url: `/dashboard/chat?conversationId=${encodeURIComponent(result.conversationId)}` };
  }

  async publish(mode: RFQMode, user: any, rfqId: string) {
    const { companyId, tenantId } = this.scope(mode, user);
    const ownerColumn = companyId ? "company_id" : "tenant_id";
    const ownerId = companyId ?? tenantId;
    const rows = await this.dataSource.query(
      `UPDATE marketplace.rfqs SET status = 'PUBLISHED', published_at = now(), updated_at = now()
       WHERE id = $1::uuid AND ${ownerColumn} = $2::uuid AND status = 'DRAFT' AND submission_deadline > now()
       RETURNING id, status, rfq_type, title, internal_reference, submission_deadline, published_at`,
      [rfqId, ownerId],
    );
    if (!rows.length) throw new NotFoundException("Draft RFQ tidak ditemukan atau batas penawarannya sudah lewat.");
    if (rows[0].rfq_type === "tertutup") await this.notifyClosedRFQInvitees(rows[0]);
    return { message: "RFQ berhasil dipublikasikan.", rfq: rows[0] };
  }

  async removeDraft(mode: RFQMode, user: any, rfqId: string) {
    const { companyId, tenantId } = this.scope(mode, user);
    const ownerColumn = companyId ? "company_id" : "tenant_id";
    const ownerId = companyId ?? tenantId;
    const { rows, fileUrls } = await this.dataSource.transaction(async (manager) => {
      const fileRows = await manager.query(
        `SELECT a.file_url FROM marketplace.rfq_attachments a
         INNER JOIN marketplace.rfqs r ON r.id=a.rfq_id
         WHERE r.id=$1::uuid AND r.${ownerColumn}=$2::uuid AND r.status='DRAFT'`,
        [rfqId, ownerId],
      );
      const deletedRows = await manager.query(
        `DELETE FROM marketplace.rfqs WHERE id = $1::uuid AND ${ownerColumn} = $2::uuid AND status = 'DRAFT' RETURNING id`,
        [rfqId, ownerId],
      );
      return { rows: deletedRows, fileUrls: fileRows.map((row: any) => String(row.file_url ?? "")) };
    });
    if (!rows.length) throw new NotFoundException("Draft RFQ tidak ditemukan.");
    await this.deleteRfqUploads(fileUrls);
    return { message: "Draft RFQ berhasil dihapus." };
  }

  /** Read-only public progress for an RFQ with an accepted SPK. No report notes or private offer data are exposed. */
  private async publicExecutionSummaries(rfqIds: string[]) {
    if (!rfqIds.length) return new Map<string, any>();
    const rows = await this.dataSource.query(
      `SELECT DISTINCT ON (e.rfq_id)
         e.rfq_id,
         CASE WHEN e.status='COMPLETED' OR handover.status='ACCEPTED' THEN 'COMPLETED' ELSE e.status END AS execution_status,
         e.progress_percent AS execution_progress_percent,
         e.start_date AS execution_start_date, e.target_end_date AS execution_target_end_date,
         COALESCE(e.completed_at,handover.reviewed_at,e.updated_at) AS execution_completed_at,
         COALESCE(ar.grand_total,o.grand_total,0)+COALESCE(ad.approved_delta,0) AS execution_grand_total,
         COALESCE(spk.spk_number,'SPK/ARUNA/' || TO_CHAR(COALESCE(ar.accepted_at AT TIME ZONE 'Asia/Jakarta',ar.created_at,e.created_at),'YYYY') || '/' ||
           UPPER(LEFT(REPLACE(COALESCE(ar.id,o.id)::text,'-',''),12))) AS execution_spk_number,
         COALESCE(spk.spk_date AT TIME ZONE 'Asia/Jakarta',ar.accepted_at AT TIME ZONE 'Asia/Jakarta',ar.created_at,e.created_at) AS execution_spk_date,
         CASE WHEN o.bidder_company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS executor_type,
         COALESCE(NULLIF(bc.company_name,''),NULLIF(bt.nama,''),o.bidder_name,'Penyedia') AS executor_name,
         COALESCE(bc.company_logo,bt.logo_url) AS executor_logo_url,
         COALESCE(ms.steps,'[]'::jsonb) AS execution_steps
       FROM marketplace.rfq_executions e
       JOIN marketplace.rfq_offers o ON o.id=e.offer_id AND o.status='ACCEPTED'
       LEFT JOIN LATERAL (
         SELECT nr.id,nr.accepted_at,nr.created_at,nr.grand_total
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) ar ON TRUE
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(a.grand_total_delta),0) AS approved_delta
         FROM marketplace.rfq_execution_addenda a
         WHERE a.execution_id=e.id AND a.status='ACCEPTED'
       ) ad ON TRUE
       LEFT JOIN LATERAL (
         SELECT h.status,h.reviewed_at FROM marketplace.rfq_execution_handovers h
         WHERE h.execution_id=e.id ORDER BY h.reviewed_at DESC NULLS LAST LIMIT 1
       ) handover ON TRUE
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id=o.id
       LEFT JOIN companies.company bc ON bc.id=o.bidder_company_id
       LEFT JOIN core.tenants bt ON bt.id=o.bidder_tenant_id
       LEFT JOIN LATERAL (
         SELECT jsonb_agg(jsonb_build_object(
           'id',m.id,'title',m.title,'status',m.status,'due_date',m.due_date,
           'submitted_at',m.submitted_at,'reviewed_at',m.reviewed_at
         ) ORDER BY m.sort_order,m.created_at) AS steps
         FROM marketplace.rfq_execution_milestones m WHERE m.execution_id=e.id
       ) ms ON TRUE
       WHERE e.rfq_id = ANY($1::uuid[]) AND e.status <> 'CANCELLED'
         AND ((e.status <> 'COMPLETED' AND handover.status IS DISTINCT FROM 'ACCEPTED')
           OR COALESCE(e.completed_at,handover.reviewed_at,e.updated_at) >= now() - interval '1 month')
       ORDER BY e.rfq_id, e.updated_at DESC NULLS LAST, e.created_at DESC`,
      [rfqIds],
    );
    return new Map<string, any>(rows.map((row: any): [string, any] => [String(row.rfq_id), row]));
  }

  async listPublic(queryParams: any, user: any) {
    const { companyId, tenantId } = this.marketplaceAudience(user);
    const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(queryParams.limit, 10) || 20));
    const offset = (page - 1) * limit;
    await this.dataSource.query(
      `UPDATE marketplace.rfqs SET status = 'CLOSED', updated_at = now()
       WHERE status = 'PUBLISHED' AND submission_deadline <= now()`,
    );
    const params: any[] = [companyId, tenantId];
    let where = `r.published_at IS NOT NULL AND ((r.status = 'PUBLISHED' AND r.submission_deadline > now()) OR EXISTS (
        SELECT 1 FROM marketplace.rfq_executions ex
        WHERE ex.rfq_id = r.id AND ex.status <> 'CANCELLED'
          AND ((ex.status <> 'COMPLETED' AND NOT EXISTS (
            SELECT 1 FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id AND h.status='ACCEPTED'
          )) OR COALESCE(ex.completed_at,(SELECT MAX(h.reviewed_at) FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id),ex.updated_at) >= now() - interval '1 month')
      ))
      AND (r.rfq_type = 'terbuka' OR (r.rfq_type = 'tertutup' AND EXISTS (
        SELECT 1 FROM marketplace.rfq_invited_recipients ir
        WHERE ir.rfq_id = r.id
          AND (($1::uuid IS NOT NULL AND ir.company_id = $1::uuid)
            OR ($2::uuid IS NOT NULL AND ir.tenant_id = $2::uuid))
      )))`;
    if (queryParams.search?.trim()) { params.push(`%${String(queryParams.search).trim()}%`); where += ` AND (r.title ILIKE $${params.length} OR r.internal_reference ILIKE $${params.length})`; }
    const items = await this.dataSource.query(
      `SELECT r.id, r.rfq_type, r.internal_reference, r.procurement_method, r.procurement_type, r.title,
              r.requesting_unit_uuid, requesting_unit.unit_name AS requesting_unit_name,
              requesting_unit.unit_logo AS requesting_unit_logo,
              r.duration_days, r.estimated_budget, r.scope, r.submission_deadline, r.published_at, r.created_at,
              CASE WHEN r.company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS owner_type,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name,
              COALESCE(c.company_logo, t.logo_url) AS owner_logo_url,
              cover.file_url AS cover_image_url,
              cover.original_name AS cover_image_name,
              k.name AS city_name, p.name AS province_name,
              (SELECT COUNT(*)::int FROM marketplace.rfq_items i WHERE i.rfq_id = r.id) AS item_count
       FROM marketplace.rfqs r
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN companies.company_units requesting_unit ON requesting_unit.unit_uuid = r.requesting_unit_uuid
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN LATERAL (
         SELECT a.file_url, a.original_name
         FROM marketplace.rfq_attachments a
         WHERE a.rfq_id = r.id AND a.rfq_item_id IS NULL AND a.file_kind = 'image'
         ORDER BY a.created_at, a.id
         LIMIT 1
       ) cover ON true
       LEFT JOIN wilayah.kabupaten k ON k.id::text = r.city_id
       LEFT JOIN wilayah.provinsi p ON p.id::text = r.province_id
       WHERE ${where}
       ORDER BY
         CASE
           WHEN EXISTS (SELECT 1 FROM marketplace.rfq_executions ex WHERE ex.rfq_id=r.id AND ex.status NOT IN ('COMPLETED','CANCELLED') AND NOT EXISTS (SELECT 1 FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id AND h.status='ACCEPTED')) THEN 0
           WHEN EXISTS (SELECT 1 FROM marketplace.rfq_executions ex WHERE ex.rfq_id=r.id AND (ex.status='COMPLETED' OR EXISTS (SELECT 1 FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id AND h.status='ACCEPTED')) AND COALESCE(ex.completed_at,(SELECT MAX(h.reviewed_at) FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id),ex.updated_at) >= now() - interval '1 month') THEN 1
           ELSE 2
         END,
         COALESCE((SELECT MAX(ex.updated_at) FROM marketplace.rfq_executions ex WHERE ex.rfq_id=r.id),r.published_at) DESC,
         r.published_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    );
    const executionSummaries = await this.publicExecutionSummaries(items.map((item: any) => String(item.id)));
    for (const item of items) Object.assign(item, executionSummaries.get(String(item.id)) ?? {});
    await Promise.all(items
      .filter((item: any) => item.rfq_type === "tertutup")
      .map((item: any) => this.notifyClosedRFQInvitees(item)));
    return { items, pagination: { page, limit } };
  }

  async getPublic(rfqId: string, user: any) {
    const { companyId, tenantId } = this.marketplaceAudience(user);
    const rows = await this.dataSource.query(
      `SELECT r.id FROM marketplace.rfqs r
       WHERE r.id = $1::uuid AND r.published_at IS NOT NULL AND ((r.status = 'PUBLISHED' AND r.submission_deadline > now()) OR EXISTS (
           SELECT 1 FROM marketplace.rfq_executions ex
           WHERE ex.rfq_id = r.id AND ex.status <> 'CANCELLED'
             AND ((ex.status <> 'COMPLETED' AND NOT EXISTS (SELECT 1 FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id AND h.status='ACCEPTED'))
               OR COALESCE(ex.completed_at,(SELECT MAX(h.reviewed_at) FROM marketplace.rfq_execution_handovers h WHERE h.execution_id=ex.id),ex.updated_at) >= now() - interval '1 month')
         ))
         AND (r.rfq_type = 'terbuka' OR (r.rfq_type = 'tertutup' AND EXISTS (
           SELECT 1 FROM marketplace.rfq_invited_recipients ir
           WHERE ir.rfq_id = r.id
             AND (($2::uuid IS NOT NULL AND ir.company_id = $2::uuid)
               OR ($3::uuid IS NOT NULL AND ir.tenant_id = $3::uuid))
         )))`,
      [rfqId, companyId, tenantId],
    );
    if (!rows.length) throw new NotFoundException("RFQ publik tidak ditemukan.");
    const rfq = await this.detail(rfqId);
    Object.assign(rfq, (await this.publicExecutionSummaries([rfqId])).get(String(rfqId)) ?? {});
    if (rfq.rfq_type === "tertutup") await this.notifyClosedRFQInvitees(rfq);
    // Private supplier invitation data must never leak through the public endpoint.
    const { invited_supplier_uuids: _privateSuppliers, invited_recipients: _privateRecipients, company_id: _company, tenant_id: _tenant, created_by: _createdBy, owner_address: _privateOwnerAddress, ...publicRfq } = rfq;
    return publicRfq;
  }

  async getMyOffer(rfqId: string, mode: RFQMode, user: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const draftRows = await this.dataSource.query(
      `SELECT draft_payload FROM marketplace.rfq_offer_drafts
       WHERE rfq_id = $1::uuid AND bidder_company_id IS NOT DISTINCT FROM $2::uuid
         AND bidder_tenant_id IS NOT DISTINCT FROM $3::uuid LIMIT 1`,
      [rfqId, companyId, tenantId],
    );
    const rows = await this.dataSource.query(
      `SELECT o.id, o.offer_price, o.ppn_rate, o.ppn_amount, o.grand_total, o.duration_days, o.valid_until, o.message, o.status, o.submitted_at, o.updated_at,
              o.bidder_technical_specification,
              o.payment_account_id, o.payment_account_type, o.payment_account_name, o.payment_account_code,
              o.payment_bank_name, o.payment_account_number, o.payment_account_holder_name,
              o.bidder_company_unit_uuid, cu.unit_name AS bidder_company_unit_name, cu.unit_logo AS bidder_company_unit_logo
       FROM marketplace.rfq_offers o
       LEFT JOIN companies.company_units cu ON cu.unit_uuid = o.bidder_company_unit_uuid
       WHERE o.rfq_id = $1::uuid AND o.bidder_company_id IS NOT DISTINCT FROM $2::uuid
         AND o.bidder_tenant_id IS NOT DISTINCT FROM $3::uuid`,
      [rfqId, companyId, tenantId],
    );
    const offer = rows[0] ?? null;
    if (!offer) return { offer: null, items: [], draft: draftRows[0]?.draft_payload ?? null };
    const items = await this.dataSource.query(
      `SELECT rfq_item_id, item_name, quantity, unit_name, unit_price, line_total,
              catalog_product_id, catalog_product_unit_id, catalog_product_name, catalog_brand_name, catalog_product_image_url
       FROM marketplace.rfq_offer_items WHERE offer_id = $1::uuid ORDER BY sort_order, id`,
      [offer.id],
    );
    const attachments = await this.dataSource.query(
      `SELECT id, rfq_item_id, file_kind, original_name, file_url, mime_type, size_bytes, created_at
       FROM marketplace.rfq_offer_attachments WHERE offer_id = $1::uuid ORDER BY created_at, id`,
      [offer.id],
    );
    const fullRFQ = await this.detail(rfqId);
    const {
      invited_supplier_uuids: _privateSuppliers,
      invited_recipients: _privateRecipients,
      company_id: _company,
      tenant_id: _tenant,
      created_by: _createdBy,
      owner_address: _privateOwnerAddress,
      ...rfq
    } = fullRFQ;
    return { rfq, offer: { ...offer, attachments }, items, draft: draftRows[0]?.draft_payload ?? null };
  }

  async saveOfferDraft(rfqId: string, mode: RFQMode, user: any, draftPayload: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const available = await this.dataSource.query(
      `SELECT r.id, r.company_id, r.tenant_id, r.created_by
       FROM marketplace.rfqs r
       WHERE r.id = $1::uuid AND r.status = 'PUBLISHED' AND r.submission_deadline > now()
         AND (r.rfq_type = 'terbuka' OR EXISTS (
           SELECT 1 FROM marketplace.rfq_invited_recipients ir WHERE ir.rfq_id = r.id
             AND (($2::uuid IS NOT NULL AND ir.company_id = $2::uuid)
               OR ($3::uuid IS NOT NULL AND ir.tenant_id = $3::uuid))
         ))`,
      [rfqId, companyId, tenantId],
    );
    const rfq = available[0];
    if (!rfq) throw new NotFoundException("RFQ tidak tersedia atau batas penawaran telah berakhir.");
    if (String(rfq.created_by) === String(user.id)
      || (companyId && String(rfq.company_id ?? "") === companyId)
      || (tenantId && String(rfq.tenant_id ?? "") === tenantId)) {
      throw new ForbiddenException("Pemilik RFQ tidak dapat menyimpan draft penawaran pada RFQ miliknya sendiri.");
    }
    const conflict = mode === "company"
      ? "ON CONFLICT (rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL"
      : "ON CONFLICT (rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL";
    await this.dataSource.query(
      `INSERT INTO marketplace.rfq_offer_drafts (rfq_id, bidder_company_id, bidder_tenant_id, submitted_by, draft_payload)
       VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::jsonb)
       ${conflict} DO UPDATE SET submitted_by = EXCLUDED.submitted_by,
         draft_payload = EXCLUDED.draft_payload, updated_at = now()`,
      [rfqId, companyId, tenantId, user.id, JSON.stringify(draftPayload ?? {})],
    );
    return { message: "Draft penawaran berhasil disimpan." };
  }

  async getOfferPaymentAccounts(rfqId: string, mode: RFQMode, user: any, unitUuid?: string) {
    const { companyId, tenantId } = this.scope(mode, user);
    const availableRFQs = await this.dataSource.query(
      `SELECT r.id, r.company_id, r.tenant_id, r.created_by
       FROM marketplace.rfqs r
       WHERE r.id = $1::uuid AND r.status = 'PUBLISHED' AND r.submission_deadline > now()
         AND (r.rfq_type = 'terbuka' OR (r.rfq_type = 'tertutup' AND EXISTS (
           SELECT 1 FROM marketplace.rfq_invited_recipients ir
           WHERE ir.rfq_id = r.id
             AND (($2::uuid IS NOT NULL AND ir.company_id = $2::uuid)
               OR ($3::uuid IS NOT NULL AND ir.tenant_id = $3::uuid))
         )))`,
      [rfqId, companyId, tenantId],
    );
    const rfq = availableRFQs[0];
    if (!rfq) throw new NotFoundException("RFQ tidak tersedia atau batas penawaran telah berakhir.");
    if (String(rfq.created_by) === String(user.id)
      || (companyId && String(rfq.company_id ?? "") === companyId)
      || (tenantId && String(rfq.tenant_id ?? "") === tenantId)) {
      throw new ForbiddenException("Pemilik RFQ tidak dapat mengajukan penawaran pada RFQ miliknya sendiri.");
    }
    if (mode === "company") {
      const requestedUnitUuid = String(unitUuid ?? "").trim();
      if (!requestedUnitUuid) return [];
      const ownedUnits = await this.dataSource.query(
        `SELECT unit_uuid FROM companies.company_units
         WHERE unit_uuid = $1::uuid AND company_id = $2::uuid AND is_active = true LIMIT 1`,
        [requestedUnitUuid, companyId],
      );
      if (!ownedUnits.length) throw new BadRequestException("Company Unit tidak aktif atau bukan milik Company ini.");
      return this.dataSource.query(
        `SELECT DISTINCT ca.id, ca.account_name, ca.account_code, ca.account_type,
                ca.bank_name, ca.account_number, ca.account_holder_name
         FROM finance.cash_accounts ca
         INNER JOIN companies.company_unit_bank_accounts cuba ON cuba.account_id = ca.id
         WHERE cuba.unit_uuid = $1::uuid AND ca.company_id = $2::uuid AND ca.tenant_id IS NULL
           AND ca.is_active = true AND ca.account_type IN ('BANK', 'KAS')
         ORDER BY ca.account_type, ca.account_name`,
        [requestedUnitUuid, companyId],
      );
    }
    return this.dataSource.query(
      `SELECT ca.id, ca.account_name, ca.account_code, ca.account_type,
              ca.bank_name, ca.account_number, ca.account_holder_name
       FROM finance.cash_accounts ca
       WHERE ca.tenant_id = $1::uuid AND ca.company_id IS NULL
         AND ca.is_active = true AND ca.account_type IN ('BANK', 'KAS')
       ORDER BY ca.account_type, ca.account_name`,
      [tenantId],
    );
  }

  async getMyFollow(rfqId: string, mode: RFQMode, user: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const rows = await this.dataSource.query(
      `SELECT id, followed_at FROM marketplace.rfq_followers
       WHERE rfq_id = $1::uuid AND bidder_company_id IS NOT DISTINCT FROM $2::uuid
         AND bidder_tenant_id IS NOT DISTINCT FROM $3::uuid`,
      [rfqId, companyId, tenantId],
    );
    const offers = await this.dataSource.query(
      `SELECT submitted_at FROM marketplace.rfq_offers
       WHERE rfq_id = $1::uuid AND bidder_company_id IS NOT DISTINCT FROM $2::uuid
         AND bidder_tenant_id IS NOT DISTINCT FROM $3::uuid LIMIT 1`,
      [rfqId, companyId, tenantId],
    );
    return { followed: rows.length > 0 || offers.length > 0, followed_at: rows[0]?.followed_at ?? offers[0]?.submitted_at ?? null };
  }

  async follow(rfqId: string, mode: RFQMode, user: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const rfqs = await this.dataSource.query(
      `SELECT id, company_id, tenant_id, created_by FROM marketplace.rfqs
       WHERE id = $1::uuid AND status = 'PUBLISHED' AND submission_deadline > now()
         AND (rfq_type = 'terbuka' OR (rfq_type = 'tertutup' AND EXISTS (
           SELECT 1 FROM marketplace.rfq_invited_recipients ir
           WHERE ir.rfq_id = marketplace.rfqs.id
             AND (($2::uuid IS NOT NULL AND ir.company_id = $2::uuid)
               OR ($3::uuid IS NOT NULL AND ir.tenant_id = $3::uuid))
         )))`,
      [rfqId, companyId, tenantId],
    );
    const rfq = rfqs[0];
    if (!rfq) throw new NotFoundException("RFQ tidak tersedia atau batas penawaran telah berakhir.");
    if (String(rfq.created_by) === String(user.id)
      || (companyId && String(rfq.company_id ?? "") === companyId)
      || (tenantId && String(rfq.tenant_id ?? "") === tenantId)) {
      throw new ForbiddenException("Pemilik RFQ tidak dapat mengikuti RFQ miliknya sendiri.");
    }

    const conflict = mode === "company"
      ? "ON CONFLICT (rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL"
      : "ON CONFLICT (rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL";
    const rows = await this.dataSource.query(
      `INSERT INTO marketplace.rfq_followers (rfq_id, bidder_company_id, bidder_tenant_id, followed_by)
       VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid)
       ${conflict} DO UPDATE SET followed_by = EXCLUDED.followed_by
       RETURNING id, followed_at`,
      [rfqId, companyId, tenantId, user.id],
    );
    return { message: "RFQ berhasil diikuti.", followed: true, followed_at: rows[0]?.followed_at ?? null };
  }

  async unfollow(rfqId: string, mode: RFQMode, user: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    await this.dataSource.query(
      `DELETE FROM marketplace.rfq_followers
       WHERE rfq_id = $1::uuid AND bidder_company_id IS NOT DISTINCT FROM $2::uuid
         AND bidder_tenant_id IS NOT DISTINCT FROM $3::uuid
         AND NOT EXISTS (
           SELECT 1 FROM marketplace.rfq_offers o WHERE o.rfq_id = $1::uuid
             AND o.bidder_company_id IS NOT DISTINCT FROM $2::uuid
             AND o.bidder_tenant_id IS NOT DISTINCT FROM $3::uuid
         )`,
      [rfqId, companyId, tenantId],
    );
    const state = await this.getMyFollow(rfqId, mode, user);
    return { message: state.followed ? "RFQ dengan penawaran tetap tersimpan di daftar partisipasi." : "RFQ dihapus dari daftar ikuti.", followed: state.followed };
  }

  async listMyRFQs(mode: RFQMode, user: any, queryParams: any) {
    const { companyId, tenantId } = this.scope(mode, user);
    const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(queryParams.limit, 10) || 20));
    const offset = (page - 1) * limit;
    const [items, counts] = await Promise.all([
      this.dataSource.query(
        `WITH participation_events AS (
           SELECT f.rfq_id, f.followed_at
           FROM marketplace.rfq_followers f
           WHERE f.bidder_company_id IS NOT DISTINCT FROM $1::uuid
             AND f.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid
           UNION ALL
           SELECT o.rfq_id, o.submitted_at AS followed_at
           FROM marketplace.rfq_offers o
           WHERE o.bidder_company_id IS NOT DISTINCT FROM $1::uuid
             AND o.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid
         ), participating AS (
           SELECT rfq_id, MIN(followed_at) AS followed_at FROM participation_events GROUP BY rfq_id
         ), latest_round AS (
           SELECT DISTINCT ON (offer_id)
                  offer_id, round_number, proposer_type, grand_total, duration_days,
                  status, accepted_at, created_at
           FROM marketplace.rfq_negotiation_rounds
           ORDER BY offer_id, round_number DESC
         )
         SELECT o.id AS offer_id, p.rfq_id, p.followed_at,
                o.offer_price, COALESCE(o.grand_total, o.offer_price) AS original_grand_total,
                CASE WHEN latest_round.offer_id IS NOT NULL THEN latest_round.grand_total
                     ELSE COALESCE(o.grand_total, o.offer_price) END AS current_grand_total,
                CASE WHEN latest_round.offer_id IS NOT NULL THEN latest_round.duration_days
                     ELSE o.duration_days END AS current_duration_days,
                CASE
                  WHEN latest_round.status = 'ACCEPTED' OR o.status = 'ACCEPTED' THEN 'Nilai disepakati'
                  WHEN latest_round.proposer_type = 'OWNER' THEN 'Revisi dari pembuat RFQ'
                  WHEN latest_round.proposer_type = 'SUPPLIER' THEN 'Revisi penawaran Anda'
                  WHEN o.id IS NOT NULL THEN 'Grand total penawaran'
                  ELSE 'Partisipasi'
                END AS current_total_label,
                latest_round.round_number AS latest_round_number,
                latest_round.status AS latest_round_status,
                latest_round.proposer_type AS latest_round_proposer_type,
                latest_round.accepted_at AS latest_accepted_at,
                o.duration_days, o.message,
                o.status AS offer_status, o.submitted_at, o.updated_at,
                r.internal_reference, r.title, r.procurement_type, r.procurement_method, r.rfq_type,
                r.status AS rfq_status, r.submission_deadline,
                (r.status = 'PUBLISHED' AND r.rfq_type = 'terbuka' AND r.submission_deadline > now()) AS is_open_for_offers,
                k.name AS city_name, pr.name AS province_name,
                r.requesting_unit_uuid, requesting_unit.unit_name AS requesting_unit_name,
                requesting_unit.unit_logo AS requesting_unit_logo,
                CASE WHEN r.company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS owner_type,
                COALESCE(c.company_logo, t.logo_url) AS owner_logo_url,
                COALESCE(offer_cover.file_url, rfq_cover.file_url) AS cover_image_url,
                COALESCE(offer_cover.original_name, rfq_cover.original_name) AS cover_image_name,
                COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name
         FROM participating p
         INNER JOIN marketplace.rfqs r ON r.id = p.rfq_id
         LEFT JOIN marketplace.rfq_offers o ON o.rfq_id = p.rfq_id
           AND o.bidder_company_id IS NOT DISTINCT FROM $1::uuid
           AND o.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid
         LEFT JOIN latest_round ON latest_round.offer_id = o.id
         LEFT JOIN companies.company c ON c.id = r.company_id
         LEFT JOIN companies.company_units requesting_unit ON requesting_unit.unit_uuid = r.requesting_unit_uuid
         LEFT JOIN core.tenants t ON t.id = r.tenant_id
         LEFT JOIN wilayah.kabupaten k ON k.id::text = r.city_id
         LEFT JOIN wilayah.provinsi pr ON pr.id::text = r.province_id
         LEFT JOIN LATERAL (
           SELECT a.file_url, a.original_name
           FROM marketplace.rfq_offer_attachments a
           WHERE a.offer_id = o.id AND a.file_kind = 'image'
           ORDER BY CASE WHEN a.rfq_item_id IS NOT NULL THEN 0 ELSE 1 END, a.created_at, a.id
           LIMIT 1
         ) offer_cover ON TRUE
         LEFT JOIN LATERAL (
           SELECT a.file_url, a.original_name
           FROM marketplace.rfq_attachments a
           WHERE a.rfq_id = r.id AND a.file_kind = 'image'
           ORDER BY CASE WHEN a.rfq_item_id IS NULL THEN 0 ELSE 1 END, a.created_at, a.id
           LIMIT 1
         ) rfq_cover ON TRUE
         ORDER BY COALESCE(o.updated_at, p.followed_at) DESC
         LIMIT $3 OFFSET $4`,
        [companyId, tenantId, limit, offset],
      ),
      this.dataSource.query(
        `SELECT COUNT(DISTINCT participant.rfq_id)::int AS total FROM (
           SELECT f.rfq_id FROM marketplace.rfq_followers f
           WHERE f.bidder_company_id IS NOT DISTINCT FROM $1::uuid AND f.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid
           UNION
           SELECT o.rfq_id FROM marketplace.rfq_offers o
           WHERE o.bidder_company_id IS NOT DISTINCT FROM $1::uuid AND o.bidder_tenant_id IS NOT DISTINCT FROM $2::uuid
         ) participant`,
        [companyId, tenantId],
      ),
    ]);
    const total = Number(counts[0]?.total ?? 0);
    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async submitOffer(
    rfqId: string,
    mode: RFQMode,
    user: any,
    body: any,
    documents: Express.Multer.File[] = [],
    itemImages: Express.Multer.File[] = [],
  ) {
    const { companyId, tenantId } = this.scope(mode, user);
    const duration = Number(body?.duration_days);
    const validUntil = String(body?.valid_until ?? "").trim();
    const message = String(body?.message ?? "").trim();
    if (!Number.isInteger(duration) || duration <= 0) throw new BadRequestException("Estimasi waktu harus berupa hari lebih dari nol.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil) || Number.isNaN(Date.parse(`${validUntil}T00:00:00Z`))
      || validUntil < new Date().toISOString().slice(0, 10)) {
      throw new BadRequestException("Pilih tanggal masa berlaku penawaran hari ini atau setelahnya.");
    }
    if (message.length > 10000) throw new BadRequestException("Rincian penawaran terlalu panjang.");
    if (documents.length > 8 || itemImages.length > 100) throw new BadRequestException("Jumlah lampiran penawaran melebihi batas.");
    if (documents.some((file) => file.originalname === RFQ_OFFER_PDF_NAME)) throw new BadRequestException("Nama file lampiran tersebut disediakan untuk surat penawaran otomatis.");

    const rfqRows = await this.dataSource.query(
      `SELECT r.id, r.company_id, r.tenant_id, r.created_by, r.tax_treatment, r.title, r.internal_reference,
              r.scope, r.technical_specification, r.created_at AS rfq_created_at,
              COALESCE(NULLIF(c.company_address, ''), NULLIF(t.alamat_detail, ''), NULLIF(t.alamat, '')) AS owner_address,
              requesting_unit.unit_name AS requesting_unit_name,
              CASE WHEN r.company_id IS NOT NULL THEN 'COMPANY' ELSE 'TENANT' END AS owner_type,
              COALESCE(NULLIF(c.company_name, ''), NULLIF(t.nama, ''), 'Penyelenggara RFQ') AS owner_name
       FROM marketplace.rfqs r
       LEFT JOIN companies.company c ON c.id = r.company_id
       LEFT JOIN core.tenants t ON t.id = r.tenant_id
       LEFT JOIN companies.company_units requesting_unit ON requesting_unit.unit_uuid = r.requesting_unit_uuid
       WHERE r.id = $1::uuid AND r.status = 'PUBLISHED' AND r.submission_deadline > now()
         AND (r.rfq_type = 'terbuka' OR (r.rfq_type = 'tertutup' AND EXISTS (
           SELECT 1 FROM marketplace.rfq_invited_recipients ir
           WHERE ir.rfq_id = r.id
             AND (($2::uuid IS NOT NULL AND ir.company_id = $2::uuid)
               OR ($3::uuid IS NOT NULL AND ir.tenant_id = $3::uuid))
         )))`,
      [rfqId, companyId, tenantId],
    );
    const rfq = rfqRows[0];
    if (!rfq) throw new NotFoundException("RFQ tidak tersedia atau batas penawaran telah berakhir.");
    const requestedPpnRate = Number(String(body?.ppn_rate ?? "0").replace(",", "."));
    const ppnRate = rfq.tax_treatment === "no_tax" ? 0 : requestedPpnRate;
    if (!Number.isFinite(ppnRate) || ppnRate < 0 || ppnRate > 100) throw new BadRequestException("Persentase PPN harus di antara 0% dan 100%.");
    if (String(rfq.created_by) === String(user.id)) {
      throw new ForbiddenException("Pembuat RFQ tidak dapat mengajukan penawaran pada RFQ sendiri.");
    }
    if ((companyId && rfq.company_id === companyId) || (tenantId && rfq.tenant_id === tenantId)) {
      throw new ForbiddenException("Pemilik RFQ tidak dapat mengajukan penawaran pada RFQ miliknya sendiri.");
    }

    const rfqItems = await this.dataSource.query(
      `SELECT id, item_type, name, quantity, unit_name, sort_order, product_image_url
       FROM marketplace.rfq_items WHERE rfq_id = $1::uuid ORDER BY sort_order, id`,
      [rfqId],
    );
    const itemImageIndexes = Array.isArray(body?.item_image_indexes) ? body.item_image_indexes.map((value: any) => String(value)) : [];
    if (itemImageIndexes.length !== itemImages.length
      || new Set(itemImageIndexes).size !== itemImageIndexes.length
      || itemImageIndexes.some((id: string) => !rfqItems.some((item: any) => String(item.id) === id && item.item_type === "barang"))) {
      throw new BadRequestException("Pemetaan foto item penawaran tidak valid.");
    }
    let bidderCompanyUnitUuid: string | null = null;
    if (mode === "company") {
      const requestedUnitUuid = String(body?.bidder_company_unit_uuid ?? "").trim();
      if (!requestedUnitUuid) throw new BadRequestException("Pilih Company Unit yang mengajukan penawaran.");
      const ownedUnits = await this.dataSource.query(
        `SELECT unit_uuid FROM companies.company_units
         WHERE unit_uuid = $1::uuid AND company_id = $2::uuid AND is_active = true LIMIT 1`,
        [requestedUnitUuid, companyId],
      );
      if (!ownedUnits.length) throw new BadRequestException("Company Unit tidak aktif atau bukan milik Company ini.");
      bidderCompanyUnitUuid = requestedUnitUuid;
    }

    const requestedPaymentAccountId = String(body?.payment_account_id ?? "").trim();
    let paymentAccount: any = null;
    if (requestedPaymentAccountId) {
      const paymentAccounts = mode === "company"
        ? await this.dataSource.query(
          `SELECT DISTINCT ca.id, ca.account_name, ca.account_code, ca.account_type,
                  ca.bank_name, ca.account_number, ca.account_holder_name
           FROM finance.cash_accounts ca
           INNER JOIN companies.company_unit_bank_accounts cuba ON cuba.account_id = ca.id
           WHERE ca.id = $1::uuid AND cuba.unit_uuid = $2::uuid
             AND ca.company_id = $3::uuid AND ca.tenant_id IS NULL
             AND ca.is_active = true AND ca.account_type IN ('BANK', 'KAS') LIMIT 1`,
          [requestedPaymentAccountId, bidderCompanyUnitUuid, companyId],
        )
        : await this.dataSource.query(
          `SELECT ca.id, ca.account_name, ca.account_code, ca.account_type,
                  ca.bank_name, ca.account_number, ca.account_holder_name
           FROM finance.cash_accounts ca
           WHERE ca.id = $1::uuid AND ca.tenant_id = $2::uuid AND ca.company_id IS NULL
             AND ca.is_active = true AND ca.account_type IN ('BANK', 'KAS') LIMIT 1`,
          [requestedPaymentAccountId, tenantId],
        );
      paymentAccount = paymentAccounts[0] ?? null;
      if (!paymentAccount) throw new BadRequestException("Akun pembayaran tidak aktif atau bukan milik Tenant/Company Unit yang dipilih.");
    }

    const submittedItems = Array.isArray(body?.items) ? body.items : [];
    const submittedById = new Map<string, any>();
    for (const item of submittedItems) {
      const itemId = String(item?.rfq_item_id ?? "").trim();
      const unitPrice = Number(item?.unit_price);
      const requestedItem = rfqItems.find((row: any) => String(row.id) === itemId);
      const quantity = Number(item?.quantity ?? requestedItem?.quantity);
      if (!itemId || !requestedItem || !Number.isFinite(unitPrice) || unitPrice <= 0
        || !Number.isFinite(quantity) || quantity <= 0 || submittedById.has(itemId)) {
        throw new BadRequestException("Isi jumlah dan harga satuan yang valid untuk setiap item RFQ.");
      }
      submittedById.set(itemId, { ...item, quantity, unit_price: unitPrice });
    }
    if (!rfqItems.length || submittedById.size !== rfqItems.length || rfqItems.some((item: any) => !submittedById.has(String(item.id)))) {
      throw new BadRequestException("Harga satuan wajib diisi untuk seluruh item RFQ.");
    }
    const quotedItems = await Promise.all(rfqItems.map(async (item: any) => {
      const submitted = submittedById.get(String(item.id))!;
      const quantity = Number(submitted.quantity);
      const unitPrice = Number(submitted.unit_price);
      let catalog: any = null;
      if (item.item_type !== "jasa") {
        const productId = String(submitted.catalog_product_id ?? "").trim();
        const productUnitId = String(submitted.catalog_product_unit_id ?? "").trim();
        if (!productId || !productUnitId) throw new BadRequestException(`Pilih produk dan satuan katalog untuk ${item.name}.`);
        const catalogRows = await this.dataSource.query(
          `SELECT p.id, p.name, p.image_url, p.brand_id, bc.name AS brand_name,
                  pup.unit_id, u.name AS unit_name, u.symbol AS unit_symbol
           FROM inventory.products p
           JOIN inventory.product_unit_prices pup
             ON pup.product_id = p.id AND pup.unit_id = $2::uuid AND pup.variant_id IS NULL
           LEFT JOIN inventory.product_units_configuration u ON u.id = pup.unit_id
           LEFT JOIN inventory.brand_configuration bc ON bc.id = p.brand_id AND bc.is_active = true
             AND ((p.tenant_id IS NOT NULL AND p.unit_uuid IS NULL AND bc.tenant_id = p.tenant_id AND bc.unit_uuid IS NULL)
               OR (p.unit_uuid IS NOT NULL AND p.tenant_id IS NULL AND bc.unit_uuid = p.unit_uuid AND bc.tenant_id IS NULL))
           WHERE p.id = $1::uuid AND p.is_active = true
             AND (($3::uuid IS NOT NULL AND p.tenant_id = $3::uuid AND p.unit_uuid IS NULL)
               OR ($4::uuid IS NOT NULL AND p.unit_uuid = $4::uuid AND p.tenant_id IS NULL))
           LIMIT 1`,
          [productId, productUnitId, tenantId, bidderCompanyUnitUuid],
        );
        if (!catalogRows.length) throw new BadRequestException(`Produk atau satuan untuk ${item.name} bukan milik katalog akun/unit yang dipilih.`);
        catalog = catalogRows[0];
      }
      return {
        rfq_item_id: String(item.id),
        item_name: String(item.name),
        quantity,
        unit_name: String(catalog?.unit_symbol || catalog?.unit_name || item.unit_name),
        unit_price: unitPrice,
        line_total: Number((quantity * unitPrice).toFixed(2)),
        sort_order: Number(item.sort_order ?? 0),
        catalog_product_id: catalog?.id ?? null,
        catalog_product_unit_id: catalog?.unit_id ?? null,
        catalog_product_name: catalog?.name ?? null,
        catalog_brand_name: catalog?.brand_name ?? null,
        catalog_product_image_url: catalog?.image_url ?? null,
      };
    }));
    const price = Number(quotedItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
    if (!Number.isFinite(price) || price <= 0) throw new BadRequestException("Total penawaran harus lebih besar dari nol.");
    const includesTax = rfq.tax_treatment === "include_tax";
    const ppnAmount = Number((includesTax
      ? price * ppnRate / (100 + ppnRate || 100)
      : price * ppnRate / 100).toFixed(2));
    const grandTotal = includesTax ? price : Number((price + ppnAmount).toFixed(2));

    const bidderName = String(mode === "company"
      ? user?.company?.company_name ?? user?.nama ?? "Company"
      : user?.tenant?.name ?? user?.nama ?? "Tenant").trim().slice(0, 250);
    const bidderProfileRows = await this.dataSource.query(
      `SELECT COALESCE(NULLIF(cu.unit_address, ''), NULLIF(c.company_address, ''),
                       NULLIF(t.alamat_detail, ''), NULLIF(t.alamat, '')) AS bidder_address,
              COALESCE(NULLIF(c.company_logo, ''), NULLIF(t.logo_url, '')) AS bidder_logo_url,
              CASE WHEN NULLIF(c.company_logo, '') IS NOT NULL THEN 'company-logo'
                   ELSE 'tenants-logo' END AS bidder_logo_folder,
              NULLIF(cu.unit_logo, '') AS bidder_unit_logo_url
       FROM (SELECT $1::uuid AS company_id, $2::uuid AS tenant_id, $3::uuid AS unit_uuid) scope
       LEFT JOIN companies.company c ON c.id = scope.company_id
       LEFT JOIN core.tenants t ON t.id = scope.tenant_id
       LEFT JOIN companies.company_units cu ON cu.unit_uuid = scope.unit_uuid`,
      [companyId, tenantId, bidderCompanyUnitUuid],
    );
    const bidderAddress = String(bidderProfileRows[0]?.bidder_address ?? "").trim();
    const readUploadImage = async (value: unknown, folder: string): Promise<Buffer | null> => {
      const raw = String(value ?? "").trim();
      if (!raw || /^https?:\/\//i.test(raw)) return null;
      try {
        const imageBuffer = await this.rfqUpload.getBufferFromUploadUrl(raw, folder);
        if (!imageBuffer) return null;
        return await sharp(imageBuffer).png().toBuffer();
      } catch {
        return null;
      }
    };
    const systemIdentityRows = await this.dataSource.query(
      `SELECT name, logo_url, tagline FROM system.system_company
       WHERE is_active = TRUE ORDER BY created_at ASC LIMIT 1`,
    );
    const systemIdentity = systemIdentityRows[0] ?? {};
    const [bidderLogoBuffer, bidderUnitLogoBuffer, systemLogoBuffer] = await Promise.all([
      readUploadImage(bidderProfileRows[0]?.bidder_logo_url, String(bidderProfileRows[0]?.bidder_logo_folder ?? "tenants-logo")),
      readUploadImage(bidderProfileRows[0]?.bidder_unit_logo_url, "unit-logo"),
      readUploadImage(systemIdentity.logo_url, "system/branding"),
    ]);
    const conflict = mode === "company"
      ? "ON CONFLICT (rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL"
      : "ON CONFLICT (rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL";
    const replacedAttachmentUrls: string[] = [];
    const savedOffer = await this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `INSERT INTO marketplace.rfq_offers
          (rfq_id, bidder_company_id, bidder_tenant_id, bidder_company_unit_uuid, submitted_by, bidder_name, offer_price, ppn_rate, ppn_amount, grand_total, duration_days, valid_until, message,
           bidder_technical_specification,
           payment_account_id, payment_account_type, payment_account_name, payment_account_code, payment_bank_name, payment_account_number, payment_account_holder_name)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6, $7, $8, $9, $10, $11, $12::date, $13, $14,
                 $15::uuid, $16, $17, $18, $19, $20, $21)
         ${conflict} DO UPDATE SET submitted_by = EXCLUDED.submitted_by, bidder_name = EXCLUDED.bidder_name,
           bidder_company_unit_uuid = EXCLUDED.bidder_company_unit_uuid,
           offer_price = EXCLUDED.offer_price, ppn_rate = EXCLUDED.ppn_rate, ppn_amount = EXCLUDED.ppn_amount,
           grand_total = EXCLUDED.grand_total, duration_days = EXCLUDED.duration_days,
           valid_until = EXCLUDED.valid_until, message = EXCLUDED.message,
           bidder_technical_specification = EXCLUDED.bidder_technical_specification,
           payment_account_id = EXCLUDED.payment_account_id, payment_account_type = EXCLUDED.payment_account_type,
           payment_account_name = EXCLUDED.payment_account_name, payment_account_code = EXCLUDED.payment_account_code,
           payment_bank_name = EXCLUDED.payment_bank_name, payment_account_number = EXCLUDED.payment_account_number,
           payment_account_holder_name = EXCLUDED.payment_account_holder_name,
           status = 'SUBMITTED', updated_at = now()
          RETURNING id, offer_price, ppn_rate, ppn_amount, grand_total, duration_days, valid_until, message, status, submitted_at, updated_at, bidder_company_unit_uuid,
                    bidder_technical_specification,
                    payment_account_id, payment_account_type, payment_account_name, payment_account_code, payment_bank_name, payment_account_number, payment_account_holder_name`,
        [rfqId, companyId, tenantId, bidderCompanyUnitUuid, user.id, bidderName, price, ppnRate, ppnAmount, grandTotal, duration, validUntil, message,
          String(body?.technical_specification ?? rfq.technical_specification ?? ""), paymentAccount?.id ?? null, paymentAccount?.account_type ?? null, paymentAccount?.account_name ?? null, paymentAccount?.account_code ?? null,
          paymentAccount?.bank_name ?? null, paymentAccount?.account_number ?? null, paymentAccount?.account_holder_name ?? null],
      );
      const offer = rows[0];
      await manager.query(
        `DELETE FROM marketplace.rfq_offer_drafts
         WHERE rfq_id = $1::uuid AND bidder_company_id IS NOT DISTINCT FROM $2::uuid
           AND bidder_tenant_id IS NOT DISTINCT FROM $3::uuid`,
        [rfqId, companyId, tenantId],
      );
      const followConflict = mode === "company"
        ? "ON CONFLICT (rfq_id, bidder_company_id) WHERE bidder_company_id IS NOT NULL"
        : "ON CONFLICT (rfq_id, bidder_tenant_id) WHERE bidder_tenant_id IS NOT NULL";
      await manager.query(
        `INSERT INTO marketplace.rfq_followers (rfq_id, bidder_company_id, bidder_tenant_id, followed_by)
         VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid)
         ${followConflict} DO UPDATE SET followed_by = EXCLUDED.followed_by`,
        [rfqId, companyId, tenantId, user.id],
      );
      await manager.query(`DELETE FROM marketplace.rfq_offer_items WHERE offer_id = $1::uuid`, [offer.id]);
      for (const item of quotedItems) {
        await manager.query(
          `INSERT INTO marketplace.rfq_offer_items
            (offer_id, rfq_item_id, item_name, quantity, unit_name, unit_price, line_total, sort_order,
             catalog_product_id, catalog_product_unit_id, catalog_product_name, catalog_brand_name, catalog_product_image_url)
           VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8, $9::uuid, $10::uuid, $11, $12, $13)`,
          [offer.id, item.rfq_item_id, item.item_name, item.quantity, item.unit_name, item.unit_price, item.line_total, item.sort_order,
            item.catalog_product_id, item.catalog_product_unit_id, item.catalog_product_name, item.catalog_brand_name, item.catalog_product_image_url],
        );
      }
      const attachmentRows = await manager.query(
        `SELECT id, rfq_item_id, original_name, file_name, file_url FROM marketplace.rfq_offer_attachments WHERE offer_id = $1::uuid`,
        [offer.id],
      );
      const retainedIds = Array.isArray(body?.retained_attachment_ids)
        ? [...new Set(body.retained_attachment_ids.map((value: any) => String(value).trim()).filter(Boolean))]
        : [];
      const previousOfferLetters = new Set(attachmentRows
        .filter((row: any) => String(row.file_name).startsWith("offer-letter-"))
        .map((row: any) => String(row.id)));
      const ownedAttachmentIds = new Set(attachmentRows
        .filter((row: any) => !previousOfferLetters.has(String(row.id)))
        .map((row: any) => String(row.id)));
      if (retainedIds.some((id: string) => !ownedAttachmentIds.has(id))) {
        throw new BadRequestException("Lampiran yang dipertahankan tidak valid.");
      }
      const retainedDocumentCount = attachmentRows.filter((row: any) =>
        !previousOfferLetters.has(String(row.id)) && !row.rfq_item_id && retainedIds.includes(String(row.id)),
      ).length;
      if (retainedDocumentCount + documents.length > 8) throw new BadRequestException("Dokumen dan foto pendukung maksimal 8 file.");
      const replacedItemIds = new Set(itemImageIndexes);
      const deleteIds = attachmentRows
        .filter((row: any) => !retainedIds.includes(String(row.id))
          || previousOfferLetters.has(String(row.id))
          || (row.rfq_item_id && replacedItemIds.has(String(row.rfq_item_id))))
        .map((row: any) => String(row.id));
      replacedAttachmentUrls.push(...attachmentRows
        .filter((row: any) => deleteIds.includes(String(row.id)))
        .map((row: any) => String(row.file_url ?? "")));
      if (deleteIds.length) {
        await manager.query(`DELETE FROM marketplace.rfq_offer_attachments WHERE offer_id = $1::uuid AND id = ANY($2::uuid[])`, [offer.id, deleteIds]);
      }
      const insertAttachment = async (file: Express.Multer.File, kind: "image" | "document", rfqItemId: string | null) => {
        await manager.query(
          `INSERT INTO marketplace.rfq_offer_attachments
            (offer_id, rfq_item_id, file_kind, original_name, file_name, file_url, mime_type, size_bytes)
           VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8)`,
          [offer.id, rfqItemId, kind, file.originalname, file.filename, `/uploads/rfq/${user.id}/${file.filename}`, file.mimetype, file.size],
        );
      };
      for (const file of documents) await insertAttachment(file, "document", null);
      for (const [index, file] of itemImages.entries()) await insertAttachment(file, "image", itemImageIndexes[index]);
      const supportingFiles = await manager.query(
        `SELECT original_name FROM marketplace.rfq_offer_attachments
         WHERE offer_id = $1::uuid AND file_kind = 'document' AND file_name NOT LIKE 'offer-letter-%' ORDER BY created_at, id`,
        [offer.id],
      );
      const imageRows = await manager.query(
        `SELECT a.original_name, a.file_name, a.mime_type, i.item_name
         FROM marketplace.rfq_offer_attachments a
         LEFT JOIN marketplace.rfq_offer_items i ON i.offer_id = a.offer_id AND i.rfq_item_id = a.rfq_item_id
         WHERE a.offer_id = $1::uuid AND a.file_kind = 'image'
         ORDER BY a.created_at, a.id`,
        [offer.id],
      );
      const attachmentPhotos = (await Promise.all(imageRows.map(async (row: any) => {
        if (!['image/jpeg', 'image/png'].includes(String(row.mime_type).toLowerCase())) return null;
        try {
          const buffer = await this.rfqUpload.getBuffer(`rfq/${user.id}/${String(row.file_name)}`);
          if (!buffer) return null;
          return {
            buffer,
            label: String(row.item_name || row.original_name || 'Foto barang'),
          };
        } catch {
          return null;
        }
      }))).filter(Boolean) as Array<{ buffer: Buffer; label: string }>;
      const itemPhotos = (await Promise.all(quotedItems.map(async (item: any) => {
        const catalogPhoto = await readUploadImage(item.catalog_product_image_url, "products-image");
        const attachedPhoto = attachmentPhotos.find((photo) => photo.label === String(item.item_name ?? ""));
        const buffer = catalogPhoto ?? attachedPhoto?.buffer ?? null;
        return buffer ? { buffer, label: String(item.catalog_product_name || item.item_name || "Foto produk") } : null;
      }))).filter(Boolean) as Array<{ buffer: Buffer; label: string }>;
      const unitRows = bidderCompanyUnitUuid
        ? await manager.query(`SELECT unit_name FROM companies.company_units WHERE unit_uuid = $1::uuid LIMIT 1`, [bidderCompanyUnitUuid])
        : [];
      const offerPdf = await this.buildRFQOfferPdf({
        rfq,
        offer,
        items: quotedItems,
        ownerName: String(rfq.owner_name ?? "Penyelenggara RFQ"),
        ownerAddress: String(rfq.owner_address ?? ""),
        ownerUnitName: String(rfq.requesting_unit_name ?? ""),
        bidderName,
        bidderUnitName: unitRows[0]?.unit_name ?? null,
        bidderAddress,
        bidderLogoBuffer,
        bidderUnitLogoBuffer,
        systemLogoBuffer,
        systemName: String(systemIdentity.name ?? "Aruna"),
        systemTagline: String(systemIdentity.tagline ?? ""),
        bidderTechnicalSpecification: String(body?.technical_specification ?? rfq.technical_specification ?? ""),
        itemPhotos,
        attachmentNames: supportingFiles.map((file: any) => String(file.original_name ?? "")),
      });
      const generatedFileName = `offer-letter-${randomUUID()}.pdf`;
      await this.rfqUpload.uploadGeneratedPdf(String(user.id), generatedFileName, offerPdf);
      await manager.query(
        `INSERT INTO marketplace.rfq_offer_attachments
          (offer_id, rfq_item_id, file_kind, original_name, file_name, file_url, mime_type, size_bytes)
         VALUES ($1::uuid, NULL, 'document', $2, $3, $4, 'application/pdf', $5)`,
        [offer.id, RFQ_OFFER_PDF_NAME, generatedFileName, `/uploads/rfq/${user.id}/${generatedFileName}`, offerPdf.length],
      );
      const attachments = await manager.query(
        `SELECT id, rfq_item_id, file_kind, original_name, file_url, mime_type, size_bytes, created_at
         FROM marketplace.rfq_offer_attachments WHERE offer_id = $1::uuid ORDER BY created_at, id`,
        [offer.id],
      );
      return { ...offer, attachments };
    });
    await this.deleteRfqUploads(replacedAttachmentUrls);
    return { message: "Penawaran berhasil dikirim.", offer: savedOffer, items: quotedItems };
  }

  private async buildRFQOfferPdf(input: {
    rfq: any;
    offer: any;
    items: any[];
    ownerName: string;
    ownerAddress: string;
    ownerUnitName: string;
    bidderName: string;
    bidderUnitName: string | null;
    bidderAddress: string;
    bidderLogoBuffer: Buffer | null;
    bidderUnitLogoBuffer: Buffer | null;
    systemLogoBuffer: Buffer | null;
    systemName: string;
    systemTagline: string;
    bidderTechnicalSpecification: string;
    itemPhotos: Array<{ buffer: Buffer; label: string }>;
    attachmentNames: string[];
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true, info: { Title: `Surat Penawaran ${input.rfq.internal_reference}`, Author: "Aruna RFQ Center" } });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("error", reject);
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;
      const margin = 42;
      const width = pageWidth - margin * 2;
      const navy = "#182B44";
      const blue = "#225091";
      const muted = "#64748B";
      const line = "#DAE2EC";
      const text = (value: unknown) => String(value ?? "").trim();
      const date = (value: unknown) => {
        if (!value) return "-";
        const parsed = new Date(String(value));
        return Number.isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
      };
      const number = (value: unknown) => Number(value ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 2 });
      const ensureSpace = (height: number) => {
        if (doc.y + height <= pageHeight - 46) return;
        doc.addPage();
        doc.y = margin;
      };
      const section = (label: string) => {
        ensureSpace(24);
        doc.moveDown(0.45);
        doc.font("Helvetica-Bold").fontSize(9.2).fillColor(blue).text(label.toLocaleUpperCase("id-ID"), margin, doc.y, { characterSpacing: 0.25 });
        doc.moveDown(0.3);
        doc.moveTo(margin, doc.y).lineTo(pageWidth - margin, doc.y).lineWidth(0.5).strokeColor(line).stroke();
        doc.moveDown(0.3);
      };
      const pair = (label: string, value: unknown) => {
        const valueText = text(value) || "-";
        doc.font("Helvetica").fontSize(8.5);
        const valueHeight = doc.heightOfString(valueText, { width: width - 168, lineGap: 1 });
        ensureSpace(Math.max(14, valueHeight + 4));
        const startY = doc.y;
        doc.font("Helvetica-Bold").fontSize(8).fillColor(muted).text(label, margin, startY, { width: 150 });
        doc.font("Helvetica").fontSize(8.5).fillColor(navy).text(valueText, margin + 158, startY, { width: width - 158, lineGap: 1 });
        doc.y = Math.max(startY + 11, doc.y) + 1;
      };
      const drawTableHeader = () => {
        const columns = [24, 210, 44, 38, 36, 76, 83];
        const labels = ["No.", "Nama Produk", "Merek", "Jumlah", "Satuan", "Harga Satuan (Rp)", "Total Harga (Rp)"];
        const top = doc.y;
        doc.save().rect(margin, top, width, 26).fill("#EFF4FA").restore();
        let x = margin;
        columns.forEach((columnWidth, index) => {
          const align = index === 4 ? "center" : index >= 3 ? "right" : "left";
          doc.font("Helvetica-Bold").fontSize(7.4).fillColor(navy).text(labels[index], x + 4, top + 9, {
            width: columnWidth - (align === "right" ? 11 : 8), align, lineGap: 0.5,
          });
          if (index < columns.length - 1) doc.moveTo(x + columnWidth, top).lineTo(x + columnWidth, top + 26).lineWidth(0.3).strokeColor("#E0E7EF").stroke();
          x += columnWidth;
        });
        doc.moveTo(margin, top + 26).lineTo(margin + width, top + 26).lineWidth(0.6).strokeColor(line).stroke();
        doc.y = top + 27;
        return columns;
      };
      const drawLogo = (buffer: Buffer | null, x: number, y: number, box: number) => {
        if (!buffer) return;
        try { doc.image(buffer, x, y, { fit: [box, box], align: "center", valign: "center" }); } catch { /* Ignore unsupported or invalid logo files. */ }
      };

      // Seller logo and identity form the letterhead; the document number is set apart on the right.
      const hasBidderLogos = Boolean(input.bidderLogoBuffer || input.bidderUnitLogoBuffer);
      drawLogo(input.bidderLogoBuffer, margin, 37, 30);
      drawLogo(input.bidderUnitLogoBuffer, margin + (input.bidderLogoBuffer ? 36 : 0), 37, 30);
      const sellerX = margin + (hasBidderLogos ? (input.bidderLogoBuffer && input.bidderUnitLogoBuffer ? 74 : 38) : 0);
      const sellerWidth = 235 - (sellerX - margin);
      doc.font("Helvetica-Bold").fontSize(14).fillColor(navy).text(input.bidderName || "Penawar RFQ", sellerX, 34, { width: sellerWidth, ellipsis: true });
      if (input.bidderUnitName) doc.font("Helvetica-Bold").fontSize(8.5).fillColor(blue).text(`Company Unit: ${input.bidderUnitName}`, sellerX, 54, { width: sellerWidth, ellipsis: true });
      if (input.bidderAddress) doc.font("Helvetica").fontSize(8).fillColor(muted).text(input.bidderAddress, sellerX, input.bidderUnitName ? 68 : 57, { width: sellerWidth, height: 28, lineGap: 1 });
      const boxX = pageWidth - margin - 190;
      doc.roundedRect(boxX, 34, 190, 49, 5).lineWidth(0.7).strokeColor(line).fillAndStroke("#F7F9FC", line);
      doc.font("Helvetica-Bold").fontSize(14).fillColor(blue).text("SURAT PENAWARAN", boxX + 9, 43, { width: 172, align: "center" });
      doc.font("Helvetica").fontSize(8.5).fillColor(muted).text(`No. ${text(input.rfq.internal_reference) || "-"}`, boxX + 9, 63, { width: 172, align: "center" });
      doc.moveTo(margin, 94).lineTo(pageWidth - margin, 94).lineWidth(2.2).strokeColor(blue).stroke();
      doc.y = 110;

      doc.font("Helvetica").fontSize(9).fillColor(navy).text("Kepada Yth.", margin, doc.y);
      doc.moveDown(0.3);
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(input.ownerUnitName || input.ownerName, margin, doc.y, { width });
      if (input.ownerUnitName && input.ownerName !== input.ownerUnitName) {
        doc.moveDown(0.15);
        doc.font("Helvetica").fontSize(8.5).fillColor(muted).text(input.ownerName, margin, doc.y);
      }
      if (input.ownerAddress) {
        doc.moveDown(0.15);
        doc.font("Helvetica").fontSize(8.2).fillColor(muted).text(input.ownerAddress, margin, doc.y, { width: width - 4, lineGap: 1 });
      }
      doc.moveDown(1.35);
      doc.font("Helvetica").fontSize(8.8).fillColor(navy).text("Dengan hormat,", margin, doc.y);
      doc.moveDown(0.55);
      doc.font("Helvetica").fontSize(8.8).fillColor(navy).text("Berdasarkan Request for Quotation berikut, bersama ini kami mengajukan penawaran:", margin, doc.y, { width, lineGap: 1.5 });
      doc.moveDown(0.35);
      pair("Nomor / Tanggal RFQ", `${text(input.rfq.internal_reference) || "-"}, ${date(input.rfq.rfq_created_at)}`);
      pair("Nama RFQ", input.rfq.title);

      section("Rincian harga penawaran");
      let columns = drawTableHeader();
      input.items.forEach((item, index) => {
        const cells = [String(index + 1), text(item.catalog_product_name) || text(item.item_name) || "-", text(item.catalog_brand_name) || "-", number(item.quantity), text(item.unit_name) || "-", number(item.unit_price), number(item.line_total)];
        doc.font("Helvetica").fontSize(8.2);
        const heights = cells.map((cell, cellIndex) => doc.heightOfString(cell, { width: columns[cellIndex] - 11, lineGap: 0.5 }));
        const rowHeight = Math.max(18, ...heights.map((height) => height + 5));
        if (doc.y + rowHeight > pageHeight - 46) {
          doc.addPage();
          doc.y = margin;
          columns = drawTableHeader();
        }
        const rowTop = doc.y;
        let x = margin;
        cells.forEach((cell, cellIndex) => {
          const align = cellIndex === 4 ? "center" : cellIndex >= 3 ? "right" : "left";
          doc.font("Helvetica").fontSize(8.2).fillColor(navy).text(cell, x + 4, rowTop + 4, {
            width: columns[cellIndex] - (align === "right" ? 11 : 8), height: rowHeight - 5,
            align, lineGap: 0.5,
          });
          if (cellIndex < columns.length - 1) doc.moveTo(x + columns[cellIndex], rowTop).lineTo(x + columns[cellIndex], rowTop + rowHeight).lineWidth(0.25).strokeColor("#E8EDF3").stroke();
          x += columns[cellIndex];
        });
        doc.moveTo(margin, rowTop + rowHeight).lineTo(margin + width, rowTop + rowHeight).lineWidth(0.4).strokeColor(line).stroke();
        doc.y = rowTop + rowHeight;
      });

      doc.moveDown(0.35);
      const totalRight = margin + width - 7;
      const totalValueWidth = 92;
      const totalLabelWidth = 155;
      const totalValueX = totalRight - totalValueWidth;
      const totalLabelX = totalValueX - 8 - totalLabelWidth;
      const amountRow = (label: string, value: string, bold = false) => {
        ensureSpace(15);
        doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 9 : 8.5).fillColor(navy);
        doc.text(label, totalLabelX, doc.y, { width: totalLabelWidth, align: "right" });
        doc.text(value, totalValueX, doc.y, { width: totalValueWidth, align: "right" });
        doc.moveDown(1.2);
      };
      const offerPrice = Number(input.offer.offer_price ?? 0);
      const taxAmount = Number(input.offer.ppn_amount ?? 0);
      const baseAmount = input.rfq.tax_treatment === "include_tax" ? offerPrice - taxAmount : offerPrice;
      amountRow("Jumlah Total", idr(baseAmount));
      amountRow(`PPN ${number(input.offer.ppn_rate)}%`, idr(taxAmount));
      doc.moveTo(totalLabelX + totalLabelWidth - 5, doc.y - 2).lineTo(totalRight, doc.y - 2).lineWidth(0.45).strokeColor(blue).stroke();
      amountRow("Grand Total", idr(input.offer.grand_total), true);
      pair("Terbilang", spellRupiah(input.offer.grand_total));

      if (input.itemPhotos.length) {
        section("Dokumentasi barang");
        const gap = 10;
        const cardWidth = (width - gap * 3) / 4;
        const imageHeight = cardWidth - 4;
        const cardHeight = 140;
        for (let start = 0; start < input.itemPhotos.length; start += 4) {
          ensureSpace(cardHeight + 8);
          const rowY = doc.y;
          input.itemPhotos.slice(start, start + 4).forEach((photo, column) => {
            const x = margin + column * (cardWidth + gap);
            doc.roundedRect(x, rowY, cardWidth, cardHeight, 5).lineWidth(0.55).strokeColor(line).stroke();
            try { doc.image(photo.buffer, x + 2, rowY + 2, { fit: [cardWidth - 4, imageHeight], align: "center", valign: "center" }); }
            catch { doc.font("Helvetica").fontSize(7).fillColor(muted).text("Foto tidak dapat ditampilkan", x + 3, rowY + 58, { width: cardWidth - 6, align: "center" }); }
            doc.font("Helvetica").fontSize(7).fillColor(navy).text(photo.label, x + 4, rowY + 122, { width: cardWidth - 8, height: 12, align: "center", ellipsis: true });
          });
          doc.y = rowY + cardHeight + 4;
        }
      }

      section("Jangka waktu dan komitmen");
      const submittedDay = Date.parse(`${String(input.offer.submitted_at ?? "").slice(0, 10)}T00:00:00Z`);
      const validDay = Date.parse(`${String(input.offer.valid_until ?? "").slice(0, 10)}T00:00:00Z`);
      const validityDays = Number.isFinite(submittedDay) && Number.isFinite(validDay) ? Math.max(0, Math.ceil((validDay - submittedDay) / 86_400_000)) : 0;
      pair("Masa berlaku penawaran", `${validityDays ? `${validityDays} hari, sampai ` : ""}${date(input.offer.valid_until)}`);
      pair("Waktu pelaksanaan", `${input.offer.duration_days} hari sejak SPK diterbitkan`);
      if (!input.offer.payment_account_id) pair("Akun pembayaran", "Belum ditentukan.");
      else if (input.offer.payment_account_type === "BANK") {
        pair("Akun pembayaran", [input.offer.payment_bank_name, `No. rekening ${text(input.offer.payment_account_number)}`, `Atas nama ${text(input.offer.payment_account_holder_name)}`].filter(Boolean).join(" · "));
      } else {
        pair("Akun pembayaran", `${text(input.offer.payment_account_name)}${input.offer.payment_account_code ? ` (${input.offer.payment_account_code})` : ""} · Akun Kas`);
      }

      const specifications = [text(input.rfq.scope), text(input.bidderTechnicalSpecification)].filter(Boolean);
      if (!specifications.length) specifications.push("Tidak ada spesifikasi teknis tambahan.");
      doc.font("Helvetica").fontSize(8.5);
      const firstSpecificationHeight = doc.heightOfString(specifications[0], { width, lineGap: 1.5 });
      ensureSpace(24 + firstSpecificationHeight + 8);
      section("Spesifikasi Teknis");
      specifications.forEach((specification) => {
        doc.font("Helvetica").fontSize(8.5);
        const specificationHeight = doc.heightOfString(specification, { width, lineGap: 1.5 });
        ensureSpace(specificationHeight + 6);
        doc.fillColor(navy).text(specification, margin, doc.y, { width, align: "justify", lineGap: 1.5 });
        doc.moveDown(0.4);
      });

      section("Dokumen pendukung");
      const names = [...new Set(input.attachmentNames.map((name) => name.trim()).filter(Boolean))];
      if (!names.length) pair("Lampiran", "Tidak ada dokumen pendukung.");
      else names.forEach((name, index) => pair(`${index + 1}.`, name));
      ensureSpace(95);
      doc.moveDown(0.35);
      doc.moveTo(margin, doc.y).lineTo(pageWidth - margin, doc.y).lineWidth(0.45).strokeColor(line).stroke();
      doc.moveDown(0.55);
      doc.font("Helvetica").fontSize(8.5).fillColor(navy).text("Demikian penawaran ini kami sampaikan. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.", margin, doc.y, { width, lineGap: 1.5 });
      doc.moveDown(1.1);
      doc.font("Helvetica").fontSize(8).fillColor(muted).text(`Dibuat pada tanggal : ${date(input.offer.updated_at ?? input.offer.submitted_at)}`, margin, doc.y, { width });
      doc.moveDown(0.55);
      doc.font("Helvetica").fontSize(8.5).fillColor(navy).text("Hormat kami,", margin, doc.y, { width });
      doc.moveDown(1.8);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(navy).text(input.bidderUnitName || input.bidderName, margin, doc.y, { width, ellipsis: true });

      const range = doc.bufferedPageRange();
      for (let page = range.start; page < range.start + range.count; page += 1) {
        doc.switchToPage(page);
        drawLogo(input.systemLogoBuffer, margin, pageHeight - 38, 23);
        doc.font("Helvetica").fontSize(7).fillColor(muted).text(
          [text(input.systemName) || "Aruna", text(input.systemTagline)].filter(Boolean).join(" · "),
          margin + 29, pageHeight - 25, { width: width - 60, align: "left" },
        );
        doc.text(`${page + 1}/${range.count}`, pageWidth - margin - 30, pageHeight - 25, { width: 30, align: "right" });
      }
      doc.end();
    });
  }
}

