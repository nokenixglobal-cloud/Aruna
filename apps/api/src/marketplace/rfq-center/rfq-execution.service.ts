import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";
import PDFDocument from "pdfkit";
import sharp from "sharp";
import { NotificationsService } from "../../notifications/notifications.service";
import type { RFQMode } from "./rfq-center.service";
import { RfqUploadService } from "../../upload/rfq/rfq-upload.service";

@Injectable()
export class RFQExecutionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
    private readonly rfqStorage: RfqUploadService,
  ) {}

  private async notifyParties(context:any,title:string,message:string,actorId:string) {
    try {
      const recipients=await this.dataSource.query(
        `SELECT DISTINCT target.user_id,target.entity_type,target.entity_id FROM (
          SELECT c.owner_user_id AS user_id,'COMPANY'::text AS entity_type,c.id AS entity_id FROM companies.company c WHERE c.id=$1::uuid
          UNION ALL SELECT c.user_id,'COMPANY'::text,c.id FROM companies.company c WHERE c.id=$1::uuid
          UNION ALL SELECT u.id,'COMPANY'::text,u.company_id FROM core.users u WHERE u.company_id=$1::uuid
          UNION ALL SELECT u.id,'TENANT'::text,u.tenant_id FROM core.users u WHERE u.tenant_id=$2::uuid
          UNION ALL SELECT c.owner_user_id,'COMPANY'::text,c.id FROM companies.company c WHERE c.id=$3::uuid
          UNION ALL SELECT c.user_id,'COMPANY'::text,c.id FROM companies.company c WHERE c.id=$3::uuid
          UNION ALL SELECT u.id,'COMPANY'::text,u.company_id FROM core.users u WHERE u.company_id=$3::uuid
          UNION ALL SELECT u.id,'TENANT'::text,u.tenant_id FROM core.users u WHERE u.tenant_id=$4::uuid
        ) target WHERE target.user_id IS NOT NULL AND target.user_id::text<>$5`,
        [context.owner_company_id??context.company_id,context.owner_tenant_id??context.tenant_id,context.bidder_company_id,context.bidder_tenant_id,actorId],
      );
      await Promise.all(recipients.map((row:any)=>this.notifications.notifyUser(String(row.user_id),"transaksi",{
        title,message,ref_id:String(context.id),ref_type:"rfq_execution",
        url:row.entity_type==="COMPANY"?`/dashboard/rfq-center/pelaksanaan/${context.id}`:`/dashboard/${encodeURIComponent(String(row.entity_id))}/rfq-center/pelaksanaan/${context.id}`,
      })));
    } catch(error) { console.error("Gagal mengirim notifikasi pelaksanaan RFQ:",error); }
  }

  private async buildBASTPdf(context: any, handover: any, reviewedBy: string, attachments: any[] = [], addenda: any[] = []) {
    const photoAttachments = await Promise.all(attachments
      .filter((file) => String(file.mime_type ?? "").startsWith("image/"))
      .map(async (file) => {
        try {
          const source = await this.rfqStorage.getBufferFromUploadUrl(file.file_url);
          if (!source) return null;
          const image = await sharp(source)
            .rotate()
            .resize({ width: 1200, height: 900, fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 84 })
            .toBuffer();
          return { name: String(file.original_name ?? "Foto bukti serah terima"), image };
        } catch (error) {
          console.warn("Foto lampiran BAST tidak dapat dimasukkan ke PDF:", file.original_name, error);
          return null;
        }
      }));
    const photos = photoAttachments.filter((photo): photo is { name: string; image: Buffer } => photo !== null);
    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 48, bufferPages: true, info: { Title: `BAST ${context.spk_number}`, Author: "Aruna RFQ Center" } });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 96;
      const navy = "#14243A";
      const blue = "#2457A7";
      const gold = "#D6A84F";
      const muted = "#64748B";
      const border = "#DCE3EC";
      const text = (value: unknown) => String(value ?? "").trim() || "-";
      const date = (value: unknown) => value
        ? new Date(String(value)).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
        : "-";
      const currency = (value: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value ?? 0));
      const ensureSpace = (height: number) => {
        if (doc.y + height > doc.page.height - 72) doc.addPage();
      };
      const heading = (label: string) => {
        ensureSpace(38);
        doc.x = 48;
        doc.moveDown(0.65);
        const y = doc.y;
        doc.font("Helvetica-Bold").fontSize(9).fillColor(blue).text(label.toUpperCase(), 48, y, { width: contentWidth, characterSpacing: 0.45 });
        const ruleY = doc.y + 5;
        doc.moveTo(48, ruleY).lineTo(pageWidth - 48, ruleY).lineWidth(0.7).strokeColor(border).stroke();
        doc.y = ruleY + 11;
        doc.x = 48;
      };
      const labelValue = (label: string, value: unknown) => {
        const rendered = text(value);
        doc.font("Helvetica").fontSize(8.7);
        const valueHeight = doc.heightOfString(rendered, { width: contentWidth - 142, lineGap: 2 });
        ensureSpace(Math.max(28, valueHeight + 18));
        const y = doc.y;
        doc.font("Helvetica-Bold").fontSize(8).fillColor(muted).text(label, 50, y, { width: 132, align: "left" });
        doc.font("Helvetica").fontSize(8.7).fillColor(navy).text(rendered, 190, y, { width: contentWidth - 142, align: "left", lineGap: 2 });
        doc.y = Math.max(doc.y, y + 11) + 6;
        doc.x = 48;
      };

      // Keep the title band, palette, and document hierarchy aligned with the SPK PDF.
      doc.save().rect(0, 0, pageWidth, 116).fill(navy).restore();
      doc.save().rect(48, 32, 4, 54).fill(gold).restore();
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#B9C8DA").text("ARUNA  /  RFQ CENTER", 64, 34, { characterSpacing: 1.4 });
      doc.font("Helvetica-Bold").fontSize(18).fillColor("#FFFFFF").text("BERITA ACARA SERAH TERIMA", 64, 52, { width: contentWidth - 16 });
      doc.font("Helvetica").fontSize(9).fillColor("#DCE6F2").text("Penerimaan hasil pekerjaan berdasarkan Surat Perintah Kerja", 64, 81);
      doc.y = 132;
      doc.font("Helvetica-Bold").fontSize(8).fillColor(muted).text("NOMOR SPK", 48, doc.y);
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(text(context.spk_number), 48, doc.y + 4, { width: 310 });
      doc.font("Helvetica").fontSize(8).fillColor(muted).text(`BAST diterbitkan ${date(handover.reviewed_at ?? new Date())}`, pageWidth - 220, 132, { width: 172, align: "right" });
      doc.y = 172;

      heading("Para pihak");
      const partiesY = doc.y;
      doc.roundedRect(48, partiesY, contentWidth, 88, 9).fillAndStroke("#F5F8FC", border);
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(blue).text("PIHAK PERTAMA · PEMBERI KERJA", 60, partiesY + 12, { width: 220 });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(text(context.owner_name), 60, partiesY + 29, { width: 220 });
      if (context.owner_address) doc.font("Helvetica").fontSize(7.5).fillColor(muted).text(String(context.owner_address), 60, partiesY + 46, { width: 218, height: 30, lineGap: 2 });
      doc.moveTo(294, partiesY + 12).lineTo(294, partiesY + 75).lineWidth(0.7).strokeColor(border).stroke();
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(blue).text("PIHAK KEDUA · PENYEDIA", 310, partiesY + 12, { width: 220 });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(navy).text(text(context.supplier_name), 310, partiesY + 29, { width: 220 });
      if (context.supplier_address) doc.font("Helvetica").fontSize(7.5).fillColor(muted).text(String(context.supplier_address), 310, partiesY + 46, { width: 218, height: 30, lineGap: 2 });
      doc.y = partiesY + 101;
      doc.x = 48;

      heading("Informasi pekerjaan dan serah terima");
      labelValue("Nomor dan judul RFQ", `${text(context.internal_reference)} · ${text(context.rfq_title)}`);
      labelValue("Nomor SPK", context.spk_number);
      labelValue("Tanggal SPK", date(context.spk_date));
      labelValue("Tanggal mulai pekerjaan", date(context.start_date));
      labelValue("Target penyelesaian", date(context.target_end_date));
      labelValue("Tanggal pengajuan BAST", date(handover.submitted_at));
      labelValue("Tanggal persetujuan BAST", date(handover.reviewed_at));
      labelValue("Nilai SPK setelah addendum", currency(context.grand_total));

      if (addenda.length) {
        heading("Addendum SPK yang disetujui");
        addenda.forEach((item, index) => {
          ensureSpace(44);
          doc.font("Helvetica-Bold").fontSize(8.5).fillColor(navy).text(`${index + 1}. ${text(item.addendum_number)} · ${text(item.title)}`, 50, doc.y, { width: contentWidth - 4, lineGap: 2 });
          doc.moveDown(0.25).font("Helvetica").fontSize(8).fillColor(muted).text(`${text(item.reason)}  |  Nilai SPK: ${currency(item.previous_total)} → ${currency(item.new_total)}`, 50, doc.y, { width: contentWidth - 4, lineGap: 2 });
          doc.moveDown(0.5);
        });
      }

      heading("Pernyataan hasil pekerjaan");
      doc.font("Helvetica").fontSize(8.8).fillColor(navy).text(
        `Pada tanggal ${date(handover.reviewed_at)}, Pihak Pertama telah memeriksa hasil pekerjaan yang diserahkan oleh Pihak Kedua. Berdasarkan persetujuan elektronik yang tercatat pada sistem Aruna, hasil pekerjaan dinyatakan diterima sesuai ruang lingkup dan ketentuan SPK beserta addendum yang telah disetujui, apabila ada.`,
        50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 },
      );
      doc.moveDown(0.7);
      doc.font("Helvetica-Bold").fontSize(8).fillColor(navy).text("Uraian hasil serah terima", 50, doc.y);
      doc.moveDown(0.35).font("Helvetica").fontSize(8.7).fillColor(navy).text(text(handover.summary), 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      if (handover.review_note) {
        doc.moveDown(0.7).font("Helvetica-Bold").fontSize(8).fillColor(navy).text("Catatan pemeriksaan", 50, doc.y);
        doc.moveDown(0.35).font("Helvetica").fontSize(8.5).fillColor(navy).text(String(handover.review_note), 50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 });
      }
      const documents = attachments.filter((file) => !String(file.mime_type ?? "").startsWith("image/"));
      if (documents.length) {
        heading("Dokumen bukti serah terima");
        documents.forEach((file, index) => {
          ensureSpace(20);
          doc.font("Helvetica").fontSize(8).fillColor(navy).text(`${index + 1}. ${text(file.original_name || "Dokumen pendukung")}`, 50, doc.y, { width: contentWidth - 4, lineGap: 2 });
          doc.moveDown(0.3);
        });
      }
      if (photos.length) {
        heading("Foto bukti serah terima");
        const gap = 12;
        const cardWidth = (contentWidth - gap) / 2;
        const cardHeight = 174;
        let photoRowY = doc.y;
        photos.forEach((photo, index) => {
          if (index % 2 === 0) {
            ensureSpace(cardHeight + 10);
            photoRowY = doc.y;
          }
          const cardX = 48 + (index % 2) * (cardWidth + gap);
          doc.roundedRect(cardX, photoRowY, cardWidth, cardHeight, 8).fillAndStroke("#F5F8FC", border);
          doc.image(photo.image, cardX + 8, photoRowY + 8, { fit: [cardWidth - 16, 132], align: "center", valign: "center" });
          doc.font("Helvetica").fontSize(7.5).fillColor(muted).text(photo.name, cardX + 8, photoRowY + 145, { width: cardWidth - 16, height: 20, ellipsis: true, lineBreak: false });
          if (index % 2 === 1 || index === photos.length - 1) doc.y = photoRowY + cardHeight + 8;
        });
      }

      ensureSpace(190);
      heading("Persetujuan para pihak");
      doc.font("Helvetica").fontSize(8.5).fillColor(navy).text(
        "Berita acara ini diterbitkan secara elektronik setelah persetujuan Pihak Pertama. Salinan digital dapat diunduh oleh kedua pihak dan menjadi bukti administrasi bahwa pekerjaan telah diserahterimakan.",
        50, doc.y, { width: contentWidth - 4, align: "justify", lineGap: 3 },
      );
      doc.moveDown(1.1);
      const signatureY = doc.y;
      doc.roundedRect(48, signatureY, 238, 78, 8).lineWidth(0.7).strokeColor(border).stroke();
      doc.roundedRect(310, signatureY, 238, 78, 8).lineWidth(0.7).strokeColor(border).stroke();
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK PERTAMA", 60, signatureY + 11);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(navy).text(text(context.owner_name), 60, signatureY + 28, { width: 214 });
      doc.font("Helvetica").fontSize(7.2).fillColor(muted).text(`Disetujui elektronik oleh ${text(reviewedBy)} · ${date(handover.reviewed_at)}`, 60, signatureY + 51, { width: 214 });
      doc.font("Helvetica-Bold").fontSize(8).fillColor(blue).text("PIHAK KEDUA", 322, signatureY + 11);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(navy).text(text(context.supplier_name), 322, signatureY + 28, { width: 214 });
      doc.font("Helvetica").fontSize(7.2).fillColor(muted).text("Penerimaan salinan melalui platform Aruna", 322, signatureY + 51, { width: 214 });

      const pages = doc.bufferedPageRange();
      for (let page = 0; page < pages.count; page += 1) {
        doc.switchToPage(pages.start + page);
        const footerY = doc.page.height - 58;
        doc.save().moveTo(48, footerY - 7).lineTo(pageWidth - 48, footerY - 7).lineWidth(0.6).strokeColor(border).stroke().restore();
        doc.font("Helvetica").fontSize(7).fillColor(muted).text(`ARUNA · BAST ${text(context.spk_number)}`, 48, footerY, { width: 330, lineBreak: false });
        doc.text(`Halaman ${page + 1} dari ${pages.count}`, pageWidth - 150, footerY, { width: 102, align: "right", lineBreak: false });
      }
      doc.end();
    });
  }

  private hasModeRole(user: any, mode: RFQMode) {
    const required = mode === "company" ? "owner" : "seller";
    return Array.isArray(user?.roles) && user.roles.some((role: any) => {
      const scope = String(role?.scope_code ?? role?.scope ?? "").toUpperCase();
      const sameCompany = mode !== "company" || role?.source !== "company" || String(role?.company_id ?? "") === String(user?.company_id ?? "");
      return sameCompany && scope === mode.toUpperCase() && String(role?.name ?? "").toLowerCase() === required;
    });
  }

  private entityId(mode: RFQMode, user: any) {
    const id = mode === "company" ? user?.company_id : user?.tenant_id ?? user?.tenantId;
    if (!id || !this.hasModeRole(user, mode)) throw new ForbiddenException("Akses pelaksanaan hanya tersedia untuk OWNER Company atau SELLER Tenant.");
    return String(id);
  }

  private async context(id: string, user: any) {
    const [row] = await this.dataSource.query(
      `SELECT e.*,r.title AS rfq_title,r.internal_reference,r.company_id AS owner_company_id,r.tenant_id AS owner_tenant_id,
              o.bidder_company_id,o.bidder_tenant_id,o.submitted_by,o.duration_days,
              COALESCE(accepted_round.grand_total,o.grand_total) AS base_grand_total,
              COALESCE(accepted_round.grand_total,o.grand_total,0)+COALESCE(addendum_totals.approved_delta,0) AS grand_total,
              COALESCE(accepted_round.ppn_rate,o.ppn_rate,0) AS ppn_rate,
              COALESCE(spk.spk_number,'SPK/ARUNA/' || TO_CHAR(COALESCE(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta',accepted_round.created_at,e.created_at),'YYYY') || '/' ||
                UPPER(LEFT(REPLACE(COALESCE(accepted_round.id,o.id)::text,'-',''),12))) AS spk_number,
              COALESCE(spk.spk_date AT TIME ZONE 'Asia/Jakarta',accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta',accepted_round.created_at,e.created_at) AS spk_date,
              COALESCE(NULLIF(c.company_name,''),NULLIF(t.nama,''),'Penyelenggara RFQ') AS owner_name,
              COALESCE(NULLIF(c.company_address,''),NULLIF(t.alamat_detail,''),NULLIF(t.alamat,'')) AS owner_address,
              COALESCE(NULLIF(bc.company_name,''),NULLIF(bt.nama,''),o.bidder_name) AS supplier_name,
              COALESCE(NULLIF(bc.company_address,''),NULLIF(bt.alamat_detail,''),NULLIF(bt.alamat,'')) AS supplier_address
       FROM marketplace.rfq_executions e JOIN marketplace.rfqs r ON r.id=e.rfq_id
       JOIN marketplace.rfq_offers o ON o.id=e.offer_id AND o.status='ACCEPTED'
       LEFT JOIN LATERAL (
         SELECT nr.id,nr.accepted_at,nr.created_at,nr.grand_total,nr.ppn_rate
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(a.grand_total_delta),0) AS approved_delta
         FROM marketplace.rfq_execution_addenda a
         WHERE a.execution_id=e.id AND a.status='ACCEPTED'
       ) addendum_totals ON TRUE
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id=o.id
       LEFT JOIN companies.company c ON c.id=r.company_id LEFT JOIN core.tenants t ON t.id=r.tenant_id
       LEFT JOIN companies.company bc ON bc.id=o.bidder_company_id LEFT JOIN core.tenants bt ON bt.id=o.bidder_tenant_id
       WHERE e.id=$1::uuid`, [id],
    );
    if (!row) throw new NotFoundException("Pelaksanaan RFQ atau SPK tidak ditemukan.");
    const companyId=String(user?.company_id??""),tenantId=String(user?.tenant_id??user?.tenantId??"");
    const isOwner=Boolean((row.owner_company_id&&companyId===String(row.owner_company_id)&&this.hasModeRole(user,"company"))||(row.owner_tenant_id&&tenantId===String(row.owner_tenant_id)&&this.hasModeRole(user,"tenant")));
    const isSupplier=Boolean((row.bidder_company_id&&companyId===String(row.bidder_company_id)&&this.hasModeRole(user,"company"))||(row.bidder_tenant_id&&tenantId===String(row.bidder_tenant_id)&&this.hasModeRole(user,"tenant")));
    if(!isOwner&&!isSupplier) throw new ForbiddenException("Pelaksanaan ini hanya dapat diakses kedua pihak pada SPK.");
    return {...row,isOwner,isSupplier};
  }

  private assertOpen(context: any) {
    if (["COMPLETED", "CANCELLED"].includes(String(context.status))) {
      throw new BadRequestException("Pelaksanaan ini telah ditutup dan tidak menerima perubahan lagi.");
    }
  }

  private milestoneApprovalLimit(title: unknown) {
    return /pelaksanaan\s+pekerjaan/i.test(String(title ?? "")) ? 3 : 1;
  }

  private async firstUnapprovedMilestone(executionId: string, executor: { query: (sql: string, parameters?: any[]) => Promise<any[]> }) {
    const stages = await executor.query(
      `SELECT id,title FROM marketplace.rfq_execution_milestones
       WHERE execution_id=$1::uuid AND lower(title) NOT LIKE '%serah terima%' AND lower(title) NOT LIKE '%bast%'
       ORDER BY sort_order,created_at`,
      [executionId],
    );
    for (const stage of stages) {
      const [counts] = await executor.query(
        `SELECT COUNT(*) FILTER (WHERE review_status='COMPLETED')::int AS approved_count
         FROM marketplace.rfq_execution_reports WHERE execution_id=$1::uuid AND milestone_id=$2::uuid`,
        [executionId,stage.id],
      );
      if (Number(counts?.approved_count ?? 0) < this.milestoneApprovalLimit(stage.title)) return stage;
    }
    return null;
  }

  async list(mode: RFQMode,user: any) {
    const entityId=this.entityId(mode,user), owner=mode==="company"?"r.company_id":"r.tenant_id", bidder=mode==="company"?"o.bidder_company_id":"o.bidder_tenant_id";
    await this.dataSource.query(
      `INSERT INTO marketplace.rfq_executions(rfq_id,offer_id,start_date,target_end_date,created_by)
       SELECT r.id,o.id,
         COALESCE((spk.spk_date AT TIME ZONE 'Asia/Jakarta')::date,(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta')::date,CURRENT_DATE),
         COALESCE((spk.spk_date AT TIME ZONE 'Asia/Jakarta')::date,(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta')::date,CURRENT_DATE)
           + GREATEST(COALESCE(accepted_round.duration_days,o.duration_days,1),1)::int,
         $2::uuid
       FROM marketplace.rfqs r JOIN marketplace.rfq_offers o ON o.rfq_id=r.id
       LEFT JOIN LATERAL (
         SELECT nr.accepted_at,nr.duration_days
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id=o.id
       WHERE o.status='ACCEPTED' AND (${owner}=$1::uuid OR ${bidder}=$1::uuid) ON CONFLICT(offer_id) DO NOTHING`,[entityId,String(user?.id??"")||null]);
    await this.dataSource.query(
      `UPDATE marketplace.rfq_executions e
       SET start_date=COALESCE(e.start_date,COALESCE((spk.spk_date AT TIME ZONE 'Asia/Jakarta')::date,(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta')::date,CURRENT_DATE)),
           target_end_date=COALESCE((spk.spk_date AT TIME ZONE 'Asia/Jakarta')::date,(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta')::date,CURRENT_DATE)
             + GREATEST(COALESCE(accepted_round.duration_days,o.duration_days,1),1)::int
       FROM marketplace.rfq_offers o
       LEFT JOIN LATERAL (
         SELECT nr.accepted_at,nr.duration_days
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id=o.id
       WHERE e.offer_id=o.id AND e.start_date IS NULL`,
    );
    await this.dataSource.query(
      `INSERT INTO marketplace.rfq_execution_milestones(execution_id,title,description,due_date,sort_order,created_by)
       SELECT e.id,s.title,s.description,COALESCE(e.start_date,CURRENT_DATE)+(GREATEST(COALESCE(accepted_round.duration_days,o.duration_days,1),1)*s.ratio)::int,s.n,$2::uuid
       FROM marketplace.rfq_executions e JOIN marketplace.rfqs r ON r.id=e.rfq_id JOIN marketplace.rfq_offers o ON o.id=e.offer_id
       LEFT JOIN LATERAL (
         SELECT nr.duration_days
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       CROSS JOIN (VALUES ('Persiapan dan koordinasi','Konfirmasi PIC, jadwal kerja, serta kebutuhan awal.',0.05,1),
         ('Pelaksanaan pekerjaan','Penyedia mengirim progres dan bukti pekerjaan.',0.55,2),
         ('Pemeriksaan hasil','Pemilik RFQ memeriksa hasil pekerjaan.',0.9,3),
         ('Serah terima / BAST','Pengajuan dan persetujuan serah terima akhir.',1.0,4)) s(title,description,ratio,n)
       WHERE (${owner}=$1::uuid OR ${bidder}=$1::uuid)
         AND NOT EXISTS(SELECT 1 FROM marketplace.rfq_execution_milestones m WHERE m.execution_id=e.id)`,[entityId,String(user?.id??"")||null]);
    return this.dataSource.query(
      `SELECT e.id,e.rfq_id,e.offer_id,e.status,e.start_date,e.target_end_date,e.progress_percent,e.created_at,e.updated_at,e.completed_at,
         r.title AS rfq_title,r.internal_reference,
         COALESCE(offer_cover.file_url,rfq_cover.file_url) AS cover_image_url,
         COALESCE(offer_cover.original_name,rfq_cover.original_name) AS cover_image_name,
         CASE WHEN ${owner}=$1::uuid THEN 'OWNER' ELSE 'SUPPLIER' END AS current_role,
         COALESCE(accepted_round.grand_total,o.grand_total,0)+COALESCE(addendum_totals.approved_delta,0) AS grand_total,o.duration_days,
         COALESCE(spk.spk_number,'SPK/ARUNA/' || TO_CHAR(COALESCE(accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta',accepted_round.created_at,e.created_at),'YYYY') || '/' ||
           UPPER(LEFT(REPLACE(COALESCE(accepted_round.id,o.id)::text,'-',''),12))) AS spk_number,
         COALESCE(spk.spk_date AT TIME ZONE 'Asia/Jakarta',accepted_round.accepted_at AT TIME ZONE 'Asia/Jakarta',accepted_round.created_at,e.created_at) AS spk_date,
         COALESCE(NULLIF(c.company_name,''),NULLIF(t.nama,''),'Penyelenggara RFQ') owner_name,
         COALESCE(NULLIF(bc.company_name,''),NULLIF(bt.nama,''),o.bidder_name) supplier_name,
         (SELECT COUNT(*)::int FROM marketplace.rfq_execution_milestones m WHERE m.execution_id=e.id) milestone_count,
         (SELECT COUNT(*)::int FROM marketplace.rfq_execution_milestones m WHERE m.execution_id=e.id AND m.status='COMPLETED') completed_milestones
       FROM marketplace.rfq_executions e JOIN marketplace.rfqs r ON r.id=e.rfq_id JOIN marketplace.rfq_offers o ON o.id=e.offer_id AND o.status='ACCEPTED'
       LEFT JOIN LATERAL (
         SELECT nr.id,nr.accepted_at,nr.created_at,nr.grand_total
         FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED'
         ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(a.grand_total_delta),0) AS approved_delta
         FROM marketplace.rfq_execution_addenda a
         WHERE a.execution_id=e.id AND a.status='ACCEPTED'
       ) addendum_totals ON TRUE
       LEFT JOIN marketplace.rfq_spk_documents spk ON spk.offer_id=o.id
       LEFT JOIN LATERAL (
         SELECT a.file_url,a.original_name
         FROM marketplace.rfq_offer_attachments a
         WHERE a.offer_id=o.id AND a.file_kind='image'
         ORDER BY a.created_at,a.id LIMIT 1
       ) offer_cover ON TRUE
       LEFT JOIN LATERAL (
         SELECT a.file_url,a.original_name
         FROM marketplace.rfq_attachments a
         WHERE a.rfq_id=r.id AND a.file_kind='image'
         ORDER BY CASE WHEN a.rfq_item_id IS NOT NULL THEN 0 ELSE 1 END,a.created_at,a.id
         LIMIT 1
       ) rfq_cover ON TRUE
       LEFT JOIN companies.company c ON c.id=r.company_id LEFT JOIN core.tenants t ON t.id=r.tenant_id
       LEFT JOIN companies.company bc ON bc.id=o.bidder_company_id LEFT JOIN core.tenants bt ON bt.id=o.bidder_tenant_id
       WHERE ${owner}=$1::uuid OR ${bidder}=$1::uuid ORDER BY (e.status='COMPLETED'),e.updated_at DESC`,[entityId]);
  }

  private async currentScopeItems(manager: any, executionId: string) {
    const [baseRow] = await manager.query(
      `SELECT COALESCE(
         (SELECT nr.items_json::jsonb FROM marketplace.rfq_negotiation_rounds nr
          WHERE nr.offer_id=e.offer_id AND nr.status='ACCEPTED'
          ORDER BY nr.round_number DESC LIMIT 1),
         (SELECT json_agg(json_build_object(
            'rfq_item_id',oi.rfq_item_id,'item_name',oi.item_name,'quantity',oi.quantity,
            'unit_name',oi.unit_name,'unit_price',oi.unit_price,'brand_name',ri.brand_name,'item_type',ri.item_type
          ) ORDER BY oi.sort_order,oi.id)::jsonb
          FROM marketplace.rfq_offer_items oi
          LEFT JOIN marketplace.rfq_items ri ON ri.id=oi.rfq_item_id
          WHERE oi.offer_id=e.offer_id),
         '[]'::jsonb
       ) AS items
       FROM marketplace.rfq_executions e WHERE e.id=$1::uuid`,
      [executionId],
    );
    const rawItems = Array.isArray(baseRow?.items)
      ? baseRow.items
      : typeof baseRow?.items === "string" ? JSON.parse(baseRow.items) : [];
    const rfqItemIds = rawItems.map((item: any) => String(item.rfq_item_id ?? item.id ?? ""))
      .filter((value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));
    const sourceRows = rfqItemIds.length
      ? await manager.query(
        `SELECT ri.id,ri.brand_name,ri.item_type,COALESCE(offer_image.file_url,rfq_image.file_url) AS image_url
         FROM marketplace.rfq_items ri
         JOIN marketplace.rfq_executions e ON e.id=$2::uuid
         LEFT JOIN LATERAL (
           SELECT a.file_url FROM marketplace.rfq_offer_attachments a
           WHERE a.offer_id=e.offer_id AND a.rfq_item_id=ri.id AND a.file_kind='image'
           ORDER BY a.created_at,a.id LIMIT 1
         ) offer_image ON TRUE
         LEFT JOIN LATERAL (
           SELECT a.file_url FROM marketplace.rfq_attachments a
           WHERE a.rfq_id=e.rfq_id AND a.rfq_item_id=ri.id AND a.file_kind='image'
           ORDER BY a.created_at,a.id LIMIT 1
         ) rfq_image ON TRUE
         WHERE ri.id=ANY($1::uuid[])`,
        [rfqItemIds, executionId],
      )
      : [];
    const sourceById = new Map<string, { item_type: string | null; brand_name: string | null; image_url: string | null }>(
      sourceRows.map((row: any): [string, { item_type: string | null; brand_name: string | null; image_url: string | null }] => [
        String(row.id), { item_type: row.item_type ?? null, brand_name: row.brand_name ?? null, image_url: row.image_url ?? null },
      ]),
    );
    const items = rawItems.map((item: any, index: number) => ({
      id: String(item.rfq_item_id ?? item.id ?? `spk-item-${index + 1}`),
      item_name: String(item.item_name ?? item.name ?? `Item ${index + 1}`),
      item_type: item.item_type ?? sourceById.get(String(item.rfq_item_id ?? item.id ?? ""))?.item_type ?? null,
      brand_name: item.brand_name ?? sourceById.get(String(item.rfq_item_id ?? item.id ?? ""))?.brand_name ?? null,
      image_url: item.image_url ?? item.image_file_url ?? sourceById.get(String(item.rfq_item_id ?? item.id ?? ""))?.image_url ?? null,
      description: item.description ?? null,
      quantity: Number(item.quantity ?? 0),
      unit_name: String(item.unit_name ?? "Unit"),
      unit_price: Number(item.unit_price ?? 0),
    }));

    const approvedChanges = await manager.query(
      `SELECT i.id,i.source_item_id,i.image_file_url,i.action,i.item_name,i.description,i.quantity,i.unit_name,i.unit_price
       FROM marketplace.rfq_execution_addenda a
       JOIN marketplace.rfq_execution_addendum_items i ON i.addendum_id=a.id
       WHERE a.execution_id=$1::uuid AND a.status='ACCEPTED'
       ORDER BY a.sequence_number,i.sort_order,i.created_at`,
      [executionId],
    );
    const removedItems = new Map<string, any>();
    for (const change of approvedChanges) {
      const sourceId = change.source_item_id == null ? null : String(change.source_item_id);
      let targetIndex = sourceId ? items.findIndex((item: any) => item.id === sourceId) : -1;
      // Compatibility for addenda created before source_item_id was added.
      if (targetIndex < 0 && change.action === "DEDUCT") {
        targetIndex = items.findIndex((item: any) => item.item_name === change.item_name
          && item.unit_name === change.unit_name && Number(item.unit_price) === Number(change.unit_price));
      }
      if (change.action === "ADD") {
        if (targetIndex >= 0) items[targetIndex].quantity += Number(change.quantity);
        else items.push({
          id: String(change.id), item_name: String(change.item_name), item_type: null,
          brand_name: null, description: change.description ?? null,
          image_url: change.image_file_url ?? removedItems.get(sourceId ?? "")?.image_url ?? null,
          quantity: Number(change.quantity), unit_name: String(change.unit_name), unit_price: Number(change.unit_price),
        });
      } else if (targetIndex >= 0) {
        const currentItem = items[targetIndex];
        items[targetIndex].quantity = Math.max(0, Number(items[targetIndex].quantity) - Number(change.quantity));
        if (items[targetIndex].quantity <= 0) {
          removedItems.set(sourceId ?? currentItem.id, currentItem);
          items.splice(targetIndex, 1);
        }
      }
    }
    return items;
  }

  async detail(id:string,user:any) {
    const context=await this.context(id,user);
    await this.syncMilestonesForAcceptedHandover(id);
    const [milestones,reports,changes,handovers,reportAttachments,changeAttachments,addenda,scopeItems,handoverAttachments]=await Promise.all([
      this.dataSource.query(`SELECT * FROM marketplace.rfq_execution_milestones WHERE execution_id=$1::uuid ORDER BY sort_order,created_at`,[id]),
      this.dataSource.query(`SELECT * FROM marketplace.rfq_execution_reports WHERE execution_id=$1::uuid ORDER BY created_at DESC`,[id]),
      this.dataSource.query(`SELECT * FROM marketplace.rfq_execution_change_requests WHERE execution_id=$1::uuid ORDER BY created_at DESC`,[id]),
      this.dataSource.query(`SELECT id,execution_id,submitted_by,summary,status,bast_file_name,review_note,reviewed_by,submitted_at,reviewed_at FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid LIMIT 1`,[id]),
      this.dataSource.query(`SELECT a.* FROM marketplace.rfq_execution_report_attachments a JOIN marketplace.rfq_execution_reports r ON r.id=a.report_id WHERE r.execution_id=$1::uuid ORDER BY a.created_at`,[id]),
      this.dataSource.query(`SELECT a.* FROM marketplace.rfq_execution_change_request_attachments a JOIN marketplace.rfq_execution_change_requests cr ON cr.id=a.request_id WHERE cr.execution_id=$1::uuid ORDER BY a.created_at,a.id`,[id]),
      this.listAddendaRows(id),
      this.currentScopeItems(this.dataSource, id),
      this.dataSource.query(`SELECT a.* FROM marketplace.rfq_execution_handover_attachments a JOIN marketplace.rfq_execution_handovers h ON h.id=a.handover_id WHERE h.execution_id=$1::uuid ORDER BY a.created_at,a.id`,[id]),
    ]);
    const {owner_company_id,owner_tenant_id,bidder_company_id,bidder_tenant_id,submitted_by,isOwner,isSupplier,...execution}=context;
    const handover=handovers[0]??null;
    return {execution,milestones,reports:reports.map((report:any)=>({...report,attachments:reportAttachments.filter((file:any)=>String(file.report_id)===String(report.id))})),changeRequests:changes.map((change:any)=>({...change,attachments:changeAttachments.filter((file:any)=>String(file.request_id)===String(change.id)),requested_by_me:change.requested_by?String(change.requested_by)===String(user?.id??""):change.requested_by_type===(isOwner?"OWNER":"SUPPLIER")})),addenda:addenda.map((item:any)=>({...item,requested_by_me:String(item.created_by??"")})),scope_items:scopeItems,handover:handover?{...handover,attachments:handoverAttachments.filter((file:any)=>String(file.handover_id)===String(handover.id))}:null,permissions:{isOwner,isSupplier}};
  }

  private async syncMilestonesForAcceptedHandover(executionId:string) {
    const [handover]=await this.dataSource.query(
      `SELECT reviewed_at FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid AND status='ACCEPTED' LIMIT 1`,
      [executionId],
    );
    if(!handover)return;
    // Final acceptance certifies the whole delivery. Sync any legacy stages
    // that predate sequential approval, without changing the normal workflow.
    await this.dataSource.query(
      `UPDATE marketplace.rfq_execution_milestones
       SET status='COMPLETED',reviewed_at=COALESCE(reviewed_at,$2),updated_at=now()
       WHERE execution_id=$1::uuid
         AND lower(title) NOT LIKE '%serah terima%'
         AND lower(title) NOT LIKE '%bast%'
         AND (status<>'COMPLETED' OR reviewed_at IS NULL)`,
      [executionId,handover.reviewed_at],
    );
  }

  private async listAddendaRows(executionId: string) {
    return this.dataSource.query(
      `SELECT a.id,a.sequence_number,a.addendum_number,a.title,a.reason,a.status,a.created_by,a.subtotal_delta,
              a.ppn_rate,a.ppn_delta,a.grand_total_delta,a.previous_total,a.new_total,a.review_note,
              a.created_at,a.accepted_at,a.responded_at,a.pdf_file_name,
              COALESCE(json_agg(json_build_object(
                'id',i.id,'source_item_id',i.source_item_id,'image_file_url',i.image_file_url,'image_file_name',i.image_file_name,
                'action',i.action,'item_name',i.item_name,'description',i.description,
                'quantity',i.quantity,'unit_name',i.unit_name,'unit_price',i.unit_price,'subtotal_delta',i.subtotal_delta
              ) ORDER BY i.sort_order) FILTER (WHERE i.id IS NOT NULL),'[]'::json) AS items
       FROM marketplace.rfq_execution_addenda a
       LEFT JOIN marketplace.rfq_execution_addendum_items i ON i.addendum_id=a.id
       WHERE a.execution_id=$1::uuid
       GROUP BY a.id
       ORDER BY a.sequence_number DESC`,
      [executionId],
    );
  }

  private buildAddendumPdf(context: any, addendum: any, items: any[], acceptedBy: string) {
    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: "A4", margin: 52, info: { Title: `Addendum ${addendum.addendum_number}`, Author: "Aruna RFQ Center" } });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      const money = (value: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value ?? 0));
      const date = (value: unknown) => value ? new Date(String(value)).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "-";
      const line = (label: string, value: unknown) => {
        doc.font("Helvetica-Bold").fontSize(9).fillColor("#64748B").text(label, 55, doc.y, { width: 150, continued: false });
        doc.font("Helvetica").fontSize(9).fillColor("#14243A").text(String(value ?? "-"), 210, doc.y - 11, { width: 330, lineGap: 2 });
        doc.moveDown(0.45);
      };
      doc.save().rect(0, 0, doc.page.width, 105).fill("#14243A").restore();
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#B9C8DA").text("ARUNA · RFQ CENTER", 52, 28, { characterSpacing: 1 });
      doc.font("Helvetica-Bold").fontSize(19).fillColor("#FFFFFF").text("ADDENDUM SURAT PERINTAH KERJA", 52, 47);
      doc.font("Helvetica").fontSize(9).fillColor("#DCE6F2").text("Perubahan lingkup dan nilai yang disetujui para pihak", 52, 76);
      doc.y = 125;
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#14243A").text(addendum.addendum_number, 52, doc.y);
      doc.moveDown(1.2);
      line("Nomor SPK awal", context.spk_number);
      line("Judul pekerjaan", context.rfq_title);
      line("Tanggal addendum", date(addendum.accepted_at));
      line("Pihak Pertama", context.owner_name);
      line("Pihak Kedua", context.supplier_name);
      line("Judul perubahan", addendum.title);
      doc.moveDown(0.4);
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#14243A").text("DASAR DAN URAIAN PERUBAHAN");
      doc.moveDown(0.35);
      doc.font("Helvetica").fontSize(9).fillColor("#14243A").text(String(addendum.reason ?? "-"), { width: 490, align: "justify", lineGap: 3 });
      doc.moveDown(0.8);
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#14243A").text("RINCIAN ITEM PERUBAHAN");
      doc.moveDown(0.5);
      items.forEach((item: any, index: number) => {
        const action = item.action === "DEDUCT" ? "Pengurangan" : "Penambahan";
        const desc = `${index + 1}. ${item.item_name} · ${action}\n${Number(item.quantity ?? 0).toLocaleString("id-ID")} ${item.unit_name} × ${money(item.unit_price)} = ${money(item.subtotal_delta)}`;
        doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#14243A").text(desc, 58, doc.y, { width: 480, lineGap: 2 });
        if (item.description) doc.font("Helvetica").fontSize(8).fillColor("#64748B").text(String(item.description), 70, doc.y + 2, { width: 465, lineGap: 2 });
        doc.moveDown(item.description ? 0.9 : 0.65);
      });
      doc.moveDown(0.5);
      const amount = (label: string, value: unknown, bold = false) => {
        doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 10 : 9).fillColor(bold ? "#2457A7" : "#64748B").text(label, 300, doc.y, { width: 120 });
        doc.font("Helvetica-Bold").fontSize(bold ? 10 : 9).fillColor("#14243A").text(money(value), 420, doc.y - 10, { width: 120, align: "right" });
        doc.moveDown(bold ? 0.65 : 0.45);
      };
      amount("Nilai SPK sebelumnya", addendum.previous_total);
      amount("Perubahan sebelum PPN", addendum.subtotal_delta);
      amount(`Perubahan PPN (${Number(addendum.ppn_rate ?? 0)}%)`, addendum.ppn_delta);
      amount("Nilai perubahan", addendum.grand_total_delta, true);
      amount("NILAI SPK SETELAH ADDENDUM", addendum.new_total, true);
      doc.moveDown(1.2);
      doc.font("Helvetica").fontSize(8.5).fillColor("#14243A").text(`Addendum ini merupakan bagian yang tidak terpisahkan dari SPK ${context.spk_number}. Ketentuan SPK awal tetap berlaku sepanjang tidak diubah secara tegas dalam addendum ini. Persetujuan elektronik ${addendum.approver_party ?? "Pihak Kedua"} tercatat atas nama ${acceptedBy} pada ${date(addendum.accepted_at)}.`, { width: 490, align: "justify", lineGap: 3 });
      doc.moveDown(1.4);
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#2457A7").text("PIHAK PERTAMA · PEMILIK RFQ", 60, doc.y, { width: 220, align: "center" });
      doc.text("PIHAK KEDUA · PENYEDIA", 320, doc.y, { width: 220, align: "center" });
      doc.moveDown(3.5);
      doc.font("Helvetica").fontSize(9).fillColor("#14243A").text(context.owner_name, 60, doc.y, { width: 220, align: "center" });
      doc.text(context.supplier_name, 320, doc.y, { width: 220, align: "center" });
      doc.end();
    });
  }

  private async effectiveTotal(manager: any, executionId: string) {
    const [row] = await manager.query(
      `SELECT COALESCE(accepted_round.grand_total,o.grand_total,0)+COALESCE(addenda.approved_delta,0) AS total
       FROM marketplace.rfq_executions e JOIN marketplace.rfq_offers o ON o.id=e.offer_id
       LEFT JOIN LATERAL (
         SELECT nr.grand_total FROM marketplace.rfq_negotiation_rounds nr
         WHERE nr.offer_id=o.id AND nr.status='ACCEPTED' ORDER BY nr.round_number DESC LIMIT 1
       ) accepted_round ON TRUE
       LEFT JOIN LATERAL (
         SELECT COALESCE(SUM(a.grand_total_delta),0) AS approved_delta
         FROM marketplace.rfq_execution_addenda a WHERE a.execution_id=e.id AND a.status='ACCEPTED'
       ) addenda ON TRUE
       WHERE e.id=$1::uuid`,
      [executionId],
    );
    return Number(row?.total ?? 0);
  }

  async createAddendum(id: string, user: any, body: any, files: Express.Multer.File[] = []) {
    const context = await this.context(id, user);
    this.assertOpen(context);
    if (!context.isOwner && !context.isSupplier) throw new ForbiddenException("Hanya para pihak pada SPK yang dapat mengajukan addendum.");
    const title = String(body?.title ?? "").trim();
    const reason = String(body?.reason ?? "").trim();
    const sourceItems = Array.isArray(body?.items) ? body.items : [];
    if (!title || !reason || sourceItems.length < 1 || sourceItems.length > 40) {
      throw new BadRequestException("Judul, alasan, dan 1–40 item perubahan wajib diisi.");
    }
    const imageIndexes = Array.isArray(body?.item_image_indexes) ? body.item_image_indexes.map((value: any) => Number(value)) : [];
    if (imageIndexes.length !== files.length || new Set(imageIndexes).size !== imageIndexes.length
      || imageIndexes.some((index: number) => !Number.isInteger(index) || index < 0 || index >= sourceItems.length)) {
      throw new BadRequestException("Pemetaan foto item addendum tidak valid.");
    }
    const imageByItemIndex = new Map<number, Express.Multer.File>(imageIndexes.map((index: number, fileIndex: number): [number, Express.Multer.File] => [index, files[fileIndex]]));
    const ppnRate = Number(context.ppn_rate ?? 0);

    const addendumId = await this.dataSource.transaction(async (manager) => {
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`, [id]);
      const [pending] = await manager.query(`SELECT id FROM marketplace.rfq_execution_addenda WHERE execution_id=$1::uuid AND status='PENDING' LIMIT 1`, [id]);
      if (pending) throw new BadRequestException("Selesaikan addendum yang masih menunggu persetujuan terlebih dahulu.");
      const currentItems = await this.currentScopeItems(manager, id);
      const items = sourceItems.map((item: any, index: number) => {
        const action = String(item?.action ?? "ADD").toUpperCase();
        const sourceItemId = String(item?.source_item_id ?? "").trim() || null;
        const image = imageByItemIndex.get(index);
        const quantity = Number(item?.quantity);
        const current = sourceItemId ? currentItems.find((row: any) => row.id === sourceItemId) : null;
        if (!["ADD", "DEDUCT"].includes(action) || !Number.isFinite(quantity) || quantity <= 0) {
          throw new BadRequestException(`Rincian item ke-${index + 1} belum valid.`);
        }
        if (sourceItemId && !current) throw new BadRequestException(`Item SPK ke-${index + 1} tidak ditemukan atau sudah berubah.`);
        if (!sourceItemId && action !== "ADD") throw new BadRequestException("Item baru hanya dapat menambah pekerjaan.");
        if (image && (sourceItemId || action !== "ADD")) throw new BadRequestException("Foto hanya dapat dilampirkan pada item baru.");
        const itemName = current ? current.item_name : String(item?.item_name ?? "").trim();
        const submittedUnitName = String(item?.unit_name ?? "").trim();
        const unitName = current && (action === "DEDUCT" || submittedUnitName === current.unit_name)
          ? current.unit_name
          : submittedUnitName;
        const unitPrice = current ? Number(current.unit_price) : Number(item?.unit_price);
        if (!itemName || !unitName || !Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new BadRequestException(`Nama, satuan, atau harga item ke-${index + 1} belum valid.`);
        }
        if (current && action === "ADD" && unitName !== current.unit_name
          && !sourceItems.some((row: any) => String(row?.source_item_id ?? "") === sourceItemId && String(row?.action ?? "").toUpperCase() === "DEDUCT")) {
          throw new BadRequestException("Perubahan satuan harus mengurangi item lama terlebih dahulu.");
        }
        if (current && action === "DEDUCT") {
          const requestedDeduction = sourceItems
            .filter((row: any) => String(row?.source_item_id ?? "") === sourceItemId && String(row?.action ?? "").toUpperCase() === "DEDUCT")
            .reduce((sum: number, row: any) => sum + Number(row?.quantity ?? 0), 0);
          if (requestedDeduction > Number(current.quantity)) throw new BadRequestException(`Pengurangan item ${itemName} melebihi volume yang tersedia.`);
        }
        const amount = Number((quantity * unitPrice).toFixed(2)) * (action === "DEDUCT" ? -1 : 1);
        return { source_item_id: sourceItemId, image_file_url: image ? `/uploads/rfq/${user.id}/${image.filename}` : null,
          image_file_name: image?.originalname ?? null, image_mime_type: image?.mimetype ?? null, action, item_name: itemName,
          description: String(item?.description ?? current?.description ?? "").trim(), quantity,
          unit_name: unitName, unit_price: unitPrice, subtotal_delta: Number(amount.toFixed(2)), sort_order: index + 1 };
      });
      const subtotalDelta = Number(items.reduce((sum: number, item: any) => sum + item.subtotal_delta, 0).toFixed(2));
      if (!subtotalDelta) throw new BadRequestException("Nilai perubahan harus lebih besar atau lebih kecil dari nol.");
      const ppnDelta = Number((subtotalDelta * ppnRate / 100).toFixed(2));
      const grandTotalDelta = Number((subtotalDelta + ppnDelta).toFixed(2));
      if (!grandTotalDelta) throw new BadRequestException("Nilai perubahan setelah pajak tidak boleh nol.");
      const previousTotal = await this.effectiveTotal(manager, id);
      const newTotal = Number((previousTotal + grandTotalDelta).toFixed(2));
      if (newTotal < 0) throw new BadRequestException("Pengurangan tidak boleh membuat nilai SPK menjadi negatif.");
      const [sequence] = await manager.query(`SELECT COALESCE(MAX(sequence_number),0)+1 AS next FROM marketplace.rfq_execution_addenda WHERE execution_id=$1::uuid`, [id]);
      const sequenceNumber = Number(sequence.next);
      const addendumNumber = `${context.spk_number}/ADD-${String(sequenceNumber).padStart(2, "0")}`;
      const [saved] = await manager.query(
        `INSERT INTO marketplace.rfq_execution_addenda
          (execution_id,sequence_number,addendum_number,title,reason,status,subtotal_delta,ppn_rate,ppn_delta,grand_total_delta,previous_total,new_total,created_by)
         VALUES ($1::uuid,$2,$3,$4,$5,'PENDING',$6,$7,$8,$9,$10,$11,$12::uuid) RETURNING id`,
        [id,sequenceNumber,addendumNumber,title,reason,subtotalDelta,ppnRate,ppnDelta,grandTotalDelta,previousTotal,newTotal,String(user?.id??"")||null],
      );
      for (const item of items) {
        await manager.query(
          `INSERT INTO marketplace.rfq_execution_addendum_items
            (addendum_id,source_item_id,image_file_url,image_file_name,image_mime_type,action,item_name,description,quantity,unit_name,unit_price,subtotal_delta,sort_order)
           VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6,$7,NULLIF($8,''),$9,$10,$11,$12,$13)`,
          [saved.id,item.source_item_id,item.image_file_url,item.image_file_name,item.image_mime_type,item.action,item.item_name,item.description,item.quantity,item.unit_name,item.unit_price,item.subtotal_delta,item.sort_order],
        );
      }
      return String(saved.id);
    });
    await this.notifyParties(context,"Addendum SPK menunggu persetujuan",`${title} mengubah nilai SPK ${context.spk_number}. Mohon periksa dan beri tanggapan.`,String(user?.id??""));
    return this.detail(id,user);
  }

  async respondAddendum(id: string, addendumId: string, user: any, body: any) {
    const context = await this.context(id, user);
    this.assertOpen(context);
    const decision = String(body?.status ?? "").toUpperCase();
    if (!["ACCEPTED", "REJECTED"].includes(decision)) throw new BadRequestException("Tanggapan addendum tidak valid.");
    const reviewNote = String(body?.review_note ?? "").trim();
    await this.dataSource.transaction(async (manager) => {
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      const [addendum] = await manager.query(`SELECT * FROM marketplace.rfq_execution_addenda WHERE id=$1::uuid AND execution_id=$2::uuid FOR UPDATE`,[addendumId,id]);
      if (!addendum) throw new NotFoundException("Addendum SPK tidak ditemukan.");
      if (addendum.status !== "PENDING") throw new BadRequestException("Addendum ini sudah ditanggapi.");
      const isRequester = String(addendum.created_by ?? "") === String(user?.id ?? "");
      if ((context.isOwner || context.isSupplier) && isRequester) throw new ForbiddenException("Addendum harus ditanggapi oleh pihak lainnya.");
      if (decision === "REJECTED") {
        await manager.query(`UPDATE marketplace.rfq_execution_addenda SET status='REJECTED',responded_by=$2::uuid,responded_at=now(),review_note=NULLIF($3,'') WHERE id=$1::uuid`,[addendumId,String(user?.id??"")||null,reviewNote]);
        return;
      }
      const previousTotal = await this.effectiveTotal(manager,id);
      const newTotal = Number((previousTotal + Number(addendum.grand_total_delta)).toFixed(2));
      if (newTotal < 0) throw new BadRequestException("Nilai SPK setelah addendum tidak boleh negatif.");
      const items = await manager.query(`SELECT * FROM marketplace.rfq_execution_addendum_items WHERE addendum_id=$1::uuid ORDER BY sort_order`,[addendumId]);
      const reviewer = String(user?.nama ?? user?.name ?? "Perwakilan Pihak Kedua");
      const acceptedAt = new Date();
      const finalAddendum = { ...addendum, previous_total: previousTotal, new_total: newTotal, accepted_at: acceptedAt, approver_party: context.isOwner ? "Pihak Pertama" : "Pihak Kedua" };
      const pdf = await this.buildAddendumPdf(context,finalAddendum,items,reviewer);
      const fileName = `${String(addendum.addendum_number).replace(/[^a-zA-Z0-9_-]/g,"-")}.pdf`;
      await manager.query(
        `UPDATE marketplace.rfq_execution_addenda
         SET status='ACCEPTED',accepted_by=$2::uuid,accepted_at=$3,responded_by=$2::uuid,responded_at=$3,previous_total=$4,new_total=$5,
             review_note=NULLIF($6,''),pdf_file_name=$7,pdf_data=$8
         WHERE id=$1::uuid`,
        [addendumId,String(user?.id??"")||null,acceptedAt,previousTotal,newTotal,reviewNote,fileName,pdf],
      );
      await manager.query(`UPDATE marketplace.rfq_executions SET updated_at=now() WHERE id=$1::uuid`,[id]);
    });
    const actionTitle = decision === "ACCEPTED" ? "Addendum SPK disetujui" : "Addendum SPK ditolak";
    await this.notifyParties(context,actionTitle,`Addendum ${addendumId} untuk SPK ${context.spk_number} telah ${decision === "ACCEPTED" ? "disetujui; nilai SPK diperbarui" : "ditolak"}.`,String(user?.id??""));
    return this.detail(id,user);
  }

  async downloadAddendum(id: string, addendumId: string, user: any) {
    await this.context(id,user);
    const [document] = await this.dataSource.query(
      `SELECT addendum_number,pdf_file_name,pdf_data,status FROM marketplace.rfq_execution_addenda WHERE id=$1::uuid AND execution_id=$2::uuid LIMIT 1`,
      [addendumId,id],
    );
    if (!document || document.status !== "ACCEPTED" || !document.pdf_data) throw new NotFoundException("PDF addendum tersedia setelah disetujui.");
    return { fileName: document.pdf_file_name || `${String(document.addendum_number).replace(/[^a-zA-Z0-9_-]/g,"-")}.pdf`, buffer: Buffer.from(document.pdf_data) };
  }

  async schedule(id:string,user:any,body:any) {
    const ctx=await this.context(id,user); this.assertOpen(ctx); if(!ctx.isOwner) throw new ForbiddenException("Jadwal ditetapkan oleh pemilik RFQ.");
    const start=body?.start_date||null,end=body?.target_end_date||null;
    if(start&&!/^\d{4}-\d{2}-\d{2}$/.test(start)||end&&!/^\d{4}-\d{2}-\d{2}$/.test(end)||start&&end&&end<start) throw new BadRequestException("Tanggal jadwal tidak valid.");
    await this.dataSource.query(`UPDATE marketplace.rfq_executions SET start_date=$2::date,target_end_date=$3::date,kickoff_notes=NULLIF($4,''),status=CASE WHEN status='PREPARATION' THEN 'IN_PROGRESS' ELSE status END,updated_at=now() WHERE id=$1::uuid`,[id,start,end,String(body?.kickoff_notes??"").trim()]);
    await this.notifyParties(ctx,"Jadwal kickoff RFQ diperbarui",`Jadwal pelaksanaan “${ctx.rfq_title}” telah diperbarui.`,String(user?.id??""));
    return this.detail(id,user);
  }

  async addMilestone(id:string,user:any,body:any) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);if(!ctx.isOwner) throw new ForbiddenException("Milestone dikelola pemilik RFQ.");
    const title=String(body?.title??"").trim();if(!title)throw new BadRequestException("Nama milestone wajib diisi.");
    const dueDate=String(body?.due_date??"").trim();if(dueDate&&!/^\d{4}-\d{2}-\d{2}$/.test(dueDate))throw new BadRequestException("Tanggal tenggat milestone tidak valid.");
    await this.dataSource.query(`INSERT INTO marketplace.rfq_execution_milestones(execution_id,title,description,due_date,sort_order,created_by) VALUES($1::uuid,$2,NULLIF($3,''),$4::date,COALESCE((SELECT MAX(sort_order)+1 FROM marketplace.rfq_execution_milestones WHERE execution_id=$1::uuid),1),$5::uuid)`,[id,title,String(body?.description??"").trim(),body?.due_date||null,String(user?.id??"")||null]);await this.notifyParties(ctx,"Milestone RFQ ditambahkan",`Tahap “${title}” ditambahkan pada pelaksanaan “${ctx.rfq_title}”.`,String(user?.id??""));return this.detail(id,user);
  }

  async report(id:string,user:any,body:any,files:Express.Multer.File[] = []) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);if(!ctx.isSupplier)throw new ForbiddenException("Laporan progres dikirim penyedia.");
    const title=String(body?.title??"").trim(),text=String(body?.body??"").trim(),progressValue=String(body?.progress_percent??"").trim(),progress=progressValue===""?null:Number(progressValue);
    if(!title||!text||progress!=null&&(!Number.isInteger(progress)||progress<0||progress>100))throw new BadRequestException("Judul, catatan, atau progres tidak valid.");
    const milestone=body?.milestone_id||null;
    if(!milestone)throw new BadRequestException("Pilih tahapan pekerjaan sebelum mengirim laporan.");
    if(files.length>8)throw new BadRequestException("Lampiran maksimal 8 file per laporan.");
    await this.dataSource.transaction(async(manager)=>{
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      const [stage]=await manager.query(`SELECT id,title,status,sort_order,reviewed_at FROM marketplace.rfq_execution_milestones WHERE id=$1::uuid AND execution_id=$2::uuid FOR UPDATE`,[milestone,id]);
      if(!stage)throw new BadRequestException("Milestone laporan tidak sesuai dengan pelaksanaan ini.");
      if(/serah\s*terima|bast/i.test(String(stage.title??"")))throw new BadRequestException("Serah terima akhir harus diajukan melalui formulir BAST.");
      const previousStage=await this.firstUnapprovedMilestone(id,manager);
      if(previousStage&&String(previousStage.id)!==String(stage.id))throw new BadRequestException(`Tahap “${previousStage.title}” harus disetujui selesai terlebih dahulu.`);
      const [countRow]=await manager.query(
        `SELECT COUNT(*) FILTER (WHERE review_status='COMPLETED')::int AS approved_count,
                COUNT(*) FILTER (WHERE review_status IS NULL)::int AS pending_count
         FROM marketplace.rfq_execution_reports WHERE execution_id=$1::uuid AND milestone_id=$2::uuid`,
        [id,milestone],
      );
      const approvalLimit=this.milestoneApprovalLimit(stage.title);
      if(Number(countRow?.approved_count??0)>=approvalLimit)throw new BadRequestException("Tahapan ini sudah mencapai jumlah persetujuan maksimal.");
      if(Number(countRow?.pending_count??0)>0)throw new BadRequestException("Laporan tahapan ini masih menunggu pemeriksaan pemilik RFQ.");
      await manager.query(`UPDATE marketplace.rfq_execution_milestones SET status='SUBMITTED',submitted_at=now(),review_note=NULL,reviewed_at=NULL,updated_at=now() WHERE id=$1::uuid AND execution_id=$2::uuid`,[milestone,id]);
      const [saved]=await manager.query(`INSERT INTO marketplace.rfq_execution_reports(execution_id,milestone_id,author_id,title,body,progress_percent) VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6) RETURNING id`,[id,milestone,String(user?.id??"")||null,title,text,progress]);
      for(const file of files) await manager.query(
        `INSERT INTO marketplace.rfq_execution_report_attachments(report_id,original_name,file_name,file_url,mime_type,size_bytes)
         VALUES($1::uuid,$2,$3,$4,$5,$6)`,[saved.id,file.originalname,file.filename,`/uploads/rfq/${user.id}/${file.filename}`,file.mimetype,file.size]);
      await manager.query(`UPDATE marketplace.rfq_executions SET progress_percent=COALESCE($2,progress_percent),status=CASE WHEN status='PREPARATION' THEN 'IN_PROGRESS' ELSE status END,updated_at=now() WHERE id=$1::uuid`,[id,progress]);
    });
    await this.notifyParties(ctx,"Laporan progres baru",`${title} · ${ctx.rfq_title}`,String(user?.id??""));return this.detail(id,user);
  }

  async reviewMilestone(id:string,milestoneId:string,user:any,body:any) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);if(!ctx.isOwner)throw new ForbiddenException("Pemeriksaan milestone hanya untuk pemilik RFQ.");
    const status=String(body?.status??"").toUpperCase();if(!["COMPLETED","REVISION_REQUIRED","IN_PROGRESS"].includes(status))throw new BadRequestException("Status milestone tidak valid.");
    const reviewNote=String(body?.review_note??"").trim();
    if(status==="REVISION_REQUIRED"&&reviewNote.length<3)throw new BadRequestException("Catatan tanggapan minimal 3 karakter.");
    let milestoneTitle="";
    await this.dataSource.transaction(async(manager)=>{
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      const [milestone]=await manager.query(`SELECT id,title,sort_order FROM marketplace.rfq_execution_milestones WHERE id=$1::uuid AND execution_id=$2::uuid FOR UPDATE`,[milestoneId,id]);
      if(!milestone)throw new NotFoundException("Milestone tidak ditemukan.");
      if(/serah\s*terima|bast/i.test(String(milestone.title??"")))throw new BadRequestException("Pemeriksaan serah terima harus dilakukan melalui alur BAST.");
      const previousStage=await this.firstUnapprovedMilestone(id,manager);
      if(previousStage&&String(previousStage.id)!==String(milestone.id))throw new BadRequestException(`Tahap “${previousStage.title}” harus disetujui selesai terlebih dahulu.`);
      const [report]=await manager.query(`SELECT id,review_status FROM marketplace.rfq_execution_reports WHERE execution_id=$1::uuid AND milestone_id=$2::uuid ORDER BY created_at DESC,id DESC LIMIT 1 FOR UPDATE`,[id,milestoneId]);
      if(!report)throw new BadRequestException("Belum ada laporan penyedia untuk tahapan ini.");
      if(report.review_status)throw new BadRequestException("Laporan terakhir sudah diperiksa.");
      await manager.query(`UPDATE marketplace.rfq_execution_reports SET review_status=$2,review_note=NULLIF($3,''),reviewed_by=$4::uuid,reviewed_at=now() WHERE id=$1::uuid`,[report.id,status,reviewNote,String(user?.id??"")||null]);
      const [approvalCount]=await manager.query(`SELECT COUNT(*)::int AS count FROM marketplace.rfq_execution_reports WHERE execution_id=$1::uuid AND milestone_id=$2::uuid AND review_status='COMPLETED'`,[id,milestoneId]);
      const milestoneStatus=status==="COMPLETED"&&Number(approvalCount?.count??0)>=this.milestoneApprovalLimit(milestone.title)?"COMPLETED":status==="COMPLETED"?"IN_PROGRESS":status;
      await manager.query(`UPDATE marketplace.rfq_execution_milestones SET status=$3,review_note=NULLIF($4,''),reviewed_at=now(),updated_at=now() WHERE id=$1::uuid AND execution_id=$2::uuid`,[milestoneId,id,milestoneStatus,reviewNote]);
      milestoneTitle=milestone.title;
    });
    const [counts]=await this.dataSource.query(`SELECT COUNT(*)::int total,COUNT(*) FILTER(WHERE status='COMPLETED')::int done FROM marketplace.rfq_execution_milestones WHERE execution_id=$1::uuid`,[id]);
    await this.dataSource.query(`UPDATE marketplace.rfq_executions SET progress_percent=$2,updated_at=now() WHERE id=$1::uuid`,[id,counts.total?Math.round(counts.done*100/counts.total):0]);await this.notifyParties(ctx,"Hasil milestone diperiksa",`Pemeriksaan tahap “${milestoneTitle}” telah diperbarui pada ${ctx.rfq_title}.`,String(user?.id??""));return this.detail(id,user);
  }

  async changeRequest(id:string,user:any,body:any,files:Express.Multer.File[] = []) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);
    const extensionDays=Number(body?.extension_days),details=String(body?.details??"").trim();
    if(!Number.isInteger(extensionDays)||extensionDays<1||extensionDays>3650||details.length<5||details.length>5000)throw new BadRequestException("Tambahan waktu harus 1–3650 hari dan alasan harus berisi 5–5000 karakter.");
    if(files.length>8)throw new BadRequestException("Lampiran maksimal 8 file.");
    const currentTargetEnd=String(ctx.target_end_date??"").slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(currentTargetEnd))throw new BadRequestException("Tanggal target selesai SPK belum ditetapkan.");
    const targetDate=new Date(`${currentTargetEnd}T00:00:00.000Z`);
    targetDate.setUTCDate(targetDate.getUTCDate()+extensionDays);
    const proposedTargetEnd=targetDate.toISOString().slice(0,10);
    const title=`Perpanjangan waktu ${extensionDays} hari`;
    await this.dataSource.transaction(async(manager)=>{
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      const [pending]=await manager.query(`SELECT id FROM marketplace.rfq_execution_change_requests WHERE execution_id=$1::uuid AND status='PENDING' LIMIT 1`,[id]);
      if(pending)throw new BadRequestException("Selesaikan pengajuan perpanjangan yang masih menunggu persetujuan terlebih dahulu.");
      const [saved]=await manager.query(
        `INSERT INTO marketplace.rfq_execution_change_requests
          (execution_id,requested_by,requested_by_type,title,details,current_target_end_date,proposed_target_end_date,extension_days)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::date,$7::date,$8) RETURNING id`,
        [id,String(user?.id??"")||null,ctx.isOwner?"OWNER":"SUPPLIER",title,details,currentTargetEnd,proposedTargetEnd,extensionDays],
      );
      for(const file of files)await manager.query(
        `INSERT INTO marketplace.rfq_execution_change_request_attachments(request_id,original_name,file_name,file_url,mime_type,size_bytes)
         VALUES($1::uuid,$2,$3,$4,$5,$6)`,
        [saved.id,file.originalname,file.filename,`/uploads/rfq/${user.id}/${file.filename}`,file.mimetype,file.size],
      );
    });
    await this.notifyParties(ctx,"Pengajuan perpanjangan waktu SPK",`${title} untuk “${ctx.rfq_title}”. Target selesai yang diajukan: ${proposedTargetEnd}.`,String(user?.id??""));return this.detail(id,user);
  }

  async respondChange(id:string,changeId:string,user:any,body:any) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);const [change]=await this.dataSource.query(`SELECT requested_by,requested_by_type,status,title,current_target_end_date,proposed_target_end_date FROM marketplace.rfq_execution_change_requests WHERE id=$1::uuid AND execution_id=$2::uuid`,[changeId,id]);
    if(!change)throw new NotFoundException("Permintaan perubahan tidak ditemukan.");if((change.requested_by_type==="OWNER"&&ctx.isOwner)||(change.requested_by_type==="SUPPLIER"&&ctx.isSupplier))throw new ForbiddenException("Permintaan perubahan hanya dapat ditanggapi oleh pihak lainnya.");if(change.status!=="PENDING")throw new BadRequestException("Permintaan sudah ditanggapi.");
    const status=String(body?.status??"").toUpperCase();if(!["APPROVED","REJECTED"].includes(status))throw new BadRequestException("Tanggapan tidak valid.");
    await this.dataSource.transaction(async(manager)=>{
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      if(status==="APPROVED"){
        const [current]=await manager.query(`SELECT target_end_date FROM marketplace.rfq_executions WHERE id=$1::uuid`,[id]);
        if(String(current?.target_end_date??"").slice(0,10)!==String(change.current_target_end_date??"").slice(0,10))throw new BadRequestException("Jadwal SPK telah berubah. Pengajuan ini perlu diajukan ulang dengan tanggal terbaru.");
        await manager.query(`UPDATE marketplace.rfq_executions SET target_end_date=$2::date,updated_at=now() WHERE id=$1::uuid`,[id,change.proposed_target_end_date]);
      }
      await manager.query(`UPDATE marketplace.rfq_execution_change_requests SET status=$3,response_note=NULLIF($4,''),responded_by=$5::uuid,responded_at=now() WHERE id=$1::uuid AND execution_id=$2::uuid`,[changeId,id,status,String(body?.response_note??"").trim(),String(user?.id??"")||null]);
    });
    await this.notifyParties(ctx,"Tanggapan perubahan pelaksanaan",status==="APPROVED"?`Perpanjangan waktu SPK disetujui. Target selesai diperbarui menjadi ${String(change.proposed_target_end_date).slice(0,10)}.`:`Pengajuan perpanjangan waktu SPK ditolak.`,String(user?.id??""));return this.detail(id,user);
  }

  async handover(id:string,user:any,body:any,files:Express.Multer.File[] = []) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);if(!ctx.isSupplier)throw new ForbiddenException("Serah terima akhir diajukan penyedia.");const summary=String(body?.summary??"").trim();if(!summary)throw new BadRequestException("Ringkasan hasil pekerjaan wajib diisi.");if(body?.declaration!=="true"&&body?.declaration!==true)throw new BadRequestException("Pernyataan pemenuhan SPK wajib dikonfirmasi.");if(files.length>8)throw new BadRequestException("Lampiran BAST maksimal 8 file.");
    const staleAttachmentUrls:string[]=[];
    await this.dataSource.transaction(async(manager)=>{
      await manager.query(`SELECT id FROM marketplace.rfq_executions WHERE id=$1::uuid FOR UPDATE`,[id]);
      const unfinishedStage=await this.firstUnapprovedMilestone(id,manager);
      if(unfinishedStage)throw new BadRequestException(`Tahap “${unfinishedStage.title}” harus disetujui selesai sebelum mengajukan BAST.`);
      const [existing]=await manager.query(`SELECT id,status FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid FOR UPDATE`,[id]);
      if(existing&&existing.status!=="REVISION_REQUIRED")throw new BadRequestException(existing.status==="ACCEPTED"?"BAST sudah disetujui.":"Pengajuan BAST sedang menunggu pemeriksaan pemilik RFQ.");
      let handoverId:string;
      if(existing){
        await manager.query(`UPDATE marketplace.rfq_execution_handovers SET submitted_by=$2::uuid,summary=$3,status='SUBMITTED',review_note=NULL,reviewed_by=NULL,submitted_at=now(),reviewed_at=NULL WHERE execution_id=$1::uuid`,[id,String(user?.id??"")||null,summary]);
        handoverId=String(existing.id);
        const previousAttachments=await manager.query(`SELECT file_url FROM marketplace.rfq_execution_handover_attachments WHERE handover_id=$1::uuid`,[handoverId]);
        staleAttachmentUrls.push(...previousAttachments.map((attachment:any)=>String(attachment.file_url??"")));
        await manager.query(`DELETE FROM marketplace.rfq_execution_handover_attachments WHERE handover_id=$1::uuid`,[handoverId]);
      } else {
        const [saved]=await manager.query(`INSERT INTO marketplace.rfq_execution_handovers(execution_id,submitted_by,summary,status) VALUES($1::uuid,$2::uuid,$3,'SUBMITTED') RETURNING id`,[id,String(user?.id??"")||null,summary]);
        handoverId=String(saved.id);
      }
      for(const file of files)await manager.query(`INSERT INTO marketplace.rfq_execution_handover_attachments(handover_id,original_name,file_name,file_url,mime_type,size_bytes) VALUES($1::uuid,$2,$3,$4,$5,$6)`,[handoverId,file.originalname,file.filename,`/uploads/rfq/${user.id}/${file.filename}`,file.mimetype,file.size]);
      await manager.query(`UPDATE marketplace.rfq_executions SET status='UNDER_REVIEW',progress_percent=GREATEST(progress_percent,90),updated_at=now() WHERE id=$1::uuid`,[id]);
    });
    await Promise.all(staleAttachmentUrls.map(async(fileUrl)=>{
      try{await this.rfqStorage.deleteUploadUrl(fileUrl);}catch(error){console.warn("Gagal menghapus lampiran BAST lama dari S3:",error);}
    }));
    await this.notifyParties(ctx,"Pengajuan serah terima pekerjaan",`Penyedia mengajukan serah terima untuk “${ctx.rfq_title}”.`,String(user?.id??""));return this.detail(id,user);
  }

  async reviewHandover(id:string,user:any,body:any) {
    const ctx=await this.context(id,user);this.assertOpen(ctx);if(!ctx.isOwner)throw new ForbiddenException("Serah terima disetujui pemilik RFQ.");const status=String(body?.status??"").toUpperCase();if(!["ACCEPTED","REVISION_REQUIRED"].includes(status))throw new BadRequestException("Status serah terima tidak valid.");
    if(status==="ACCEPTED") {
      const unfinishedStage=await this.firstUnapprovedMilestone(id,this.dataSource);
      if(unfinishedStage)throw new BadRequestException(`Tahap “${unfinishedStage.title}” harus disetujui selesai sebelum BAST disetujui.`);
    }
    const result=await this.dataSource.query(`UPDATE marketplace.rfq_execution_handovers SET status=$2,review_note=NULLIF($3,''),reviewed_by=$4::uuid,reviewed_at=now() WHERE execution_id=$1::uuid AND status IN('SUBMITTED','REVISION_REQUIRED') RETURNING id`,[id,status,String(body?.review_note??"").trim(),String(user?.id??"")||null]);if(!result.length)throw new BadRequestException("Belum ada pengajuan serah terima untuk diperiksa.");
    const executionStatus=status==="ACCEPTED"?"COMPLETED":"REVISION_REQUIRED";await this.dataSource.query(`UPDATE marketplace.rfq_executions SET status=$2::varchar,progress_percent=CASE WHEN $2::varchar='COMPLETED' THEN 100 ELSE GREATEST(progress_percent,90) END,completed_at=CASE WHEN $2::varchar='COMPLETED' THEN now() ELSE NULL END,updated_at=now() WHERE id=$1::uuid`,[id,executionStatus]);
    if(status==="ACCEPTED")await this.syncMilestonesForAcceptedHandover(id);
    const currentContext=await this.context(id,user);
    if(status==="ACCEPTED") {
      const context=currentContext;
      const [handover]=await this.dataSource.query(`SELECT * FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid`,[id]);
      const attachments=await this.dataSource.query(`SELECT original_name,file_url,mime_type FROM marketplace.rfq_execution_handover_attachments WHERE handover_id=$1::uuid ORDER BY created_at,id`,[handover.id]);
      const addenda=await this.dataSource.query(`SELECT addendum_number,title,reason,previous_total,new_total FROM marketplace.rfq_execution_addenda WHERE execution_id=$1::uuid AND status='ACCEPTED' ORDER BY sequence_number`,[id]);
      const pdf=await this.buildBASTPdf(context,handover,String(context.owner_name??"Pemilik RFQ"),attachments,addenda);
      const fileName=`BAST-${String(context.internal_reference??id).replace(/[^a-zA-Z0-9-]/g,"-")}.pdf`;
      await this.dataSource.query(`UPDATE marketplace.rfq_execution_handovers SET bast_file_name=$2,bast_pdf=$3 WHERE execution_id=$1::uuid`,[id,fileName,pdf]);
    }
    await this.notifyParties(currentContext,status==="ACCEPTED"?"Serah terima disetujui":"Serah terima perlu perbaikan",status==="ACCEPTED"?`Pekerjaan “${currentContext.rfq_title}” selesai dan BAST telah diterbitkan.`:`Pengajuan serah terima “${currentContext.rfq_title}” memerlukan perbaikan.`,String(user?.id??""));
    return this.detail(id,user);
  }

  async downloadBAST(id:string,user:any) {
    const context=await this.context(id,user);
    const [document]=await this.dataSource.query(`SELECT bast_file_name,bast_pdf,status FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid LIMIT 1`,[id]);
    if(!document||document.status!=="ACCEPTED"||!document.bast_pdf)throw new NotFoundException("BAST belum tersedia sebelum serah terima disetujui.");
    const [handover]=await this.dataSource.query(`SELECT * FROM marketplace.rfq_execution_handovers WHERE execution_id=$1::uuid LIMIT 1`,[id]);
    const [attachments,addenda]=await Promise.all([
      this.dataSource.query(`SELECT original_name,file_url,mime_type FROM marketplace.rfq_execution_handover_attachments WHERE handover_id=$1::uuid ORDER BY created_at,id`,[handover.id]),
      this.dataSource.query(`SELECT addendum_number,title,reason,previous_total,new_total FROM marketplace.rfq_execution_addenda WHERE execution_id=$1::uuid AND status='ACCEPTED' ORDER BY sequence_number`,[id]),
    ]);
    // Rebuild for older accepted BASTs too, so the stored/downloaded copy includes embedded photos.
    const pdf=await this.buildBASTPdf(context,handover,context.owner_name,attachments,addenda);
    const fileName=document.bast_file_name||`BAST-${id}.pdf`;
    await this.dataSource.query(`UPDATE marketplace.rfq_execution_handovers SET bast_file_name=$2,bast_pdf=$3 WHERE execution_id=$1::uuid`,[id,fileName,pdf]);
    return {fileName,buffer:pdf};
  }
}
