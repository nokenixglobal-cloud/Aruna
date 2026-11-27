//====================================================================================
// apps\api\src\company\accounting\fund-requests\fund-requests.service.ts
//====================================================================================

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { InjectRepository } from "@nestjs/typeorm";

import {
  DataSource,
  Repository,
} from "typeorm";

import { FundRequest } from "./entities/fund-request.entity";

import { Budget } from "../budgets/entities/budget.entity";

import { BudgetItem } from "../budgets/entities/budget-item.entity";

import { BudgetRealization } from "../budgets/entities/budget-realization.entity";

import { CreateFundRequestDto } from "./dto/create-fund-request.dto";

import { TaxType } from "../tax-types/entities/tax-type.entity";
import { ApprovalEngineService } from "../../../core/approval-engine/approval-engine.service";
import { extname } from "path";

/* =========================================================
   SERVICE
========================================================= */

@Injectable()
export class FundRequestsService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(FundRequest)
    private readonly fundRequestRepo: Repository<FundRequest>,

    @InjectRepository(Budget)
    private readonly budgetRepo: Repository<Budget>,

    @InjectRepository(BudgetItem)
    private readonly budgetItemRepo: Repository<BudgetItem>,

    @InjectRepository(BudgetRealization)
    private readonly realizationRepo: Repository<BudgetRealization>,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  /* =======================================================
     CREATE
  ======================================================= */

  async create(payload: {
    companyId: string;
    userId: string;
    dto: CreateFundRequestDto;
    attachment?: string | null;
  }) {
    const {
      companyId,
      userId,
      dto,
      attachment,
    } = payload;

    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi.",
      );
    }

    if (!userId) {
      throw new BadRequestException(
        "User tidak terdeteksi.",
      );
    }

    return this.dataSource.transaction(
      async (manager) => {
        /* ================================================
           1. VALIDASI BUDGET
        ================================================= */

        const budget =
          await manager.findOne(
            Budget,
            {
              where: {
                id: dto.budget_id,
                companyId,
              },
            },
          );

        if (!budget) {
          throw new NotFoundException(
            "Anggaran tidak ditemukan.",
          );
        }

        if (
          budget.status !==
          "active"
        ) {
          throw new BadRequestException(
            "Anggaran belum aktif atau sudah tidak dapat digunakan.",
          );
        }

        /* ================================================
           2. VALIDASI BUDGET ITEM
        ================================================= */

        const budgetItem =
          await manager.findOne(
            BudgetItem,
            {
              where: {
                id: dto.budget_item_id,
                budgetId:
                  budget.id,
              },
            },
          );

        if (!budgetItem) {
          throw new NotFoundException(
            "Item anggaran tidak ditemukan.",
          );
        }

        const budgetAmount =
          Number(
            budgetItem.budget_amount ??
              0,
          );

        const requestAmount =
          Number(dto.amount);
        const taxAmount = Number(dto.tax_amount ?? 0);
        const totalAmount = requestAmount + taxAmount;

        if (
          !Number.isFinite(
            requestAmount,
          ) ||
          requestAmount <= 0
        ) {
          throw new BadRequestException(
            "Nominal pengajuan tidak valid.",
          );
        }

        /* ================================================
           3. REALISASI AKTUAL
        ================================================= */

        const realizationRaw =
          await manager
            .createQueryBuilder(
              BudgetRealization,
              "realization",
            )
            .select(
              "COALESCE(SUM(realization.amount), 0)",
              "total",
            )
            .where(
              "realization.budget_item_id = :budgetItemId",
              {
                budgetItemId:
                  budgetItem.id,
              },
            )
            .getRawOne();

        const realizedAmount =
          Number(
            realizationRaw?.total ??
              0,
          );

        /* ================================================
           4. FUND REQUEST YANG MASIH MENGIKAT ANGGARAN

           pending + approved = commitment.

           rejected / cancelled / paid
           tidak dihitung.
        ================================================= */

        const commitmentRaw =
          await manager
            .createQueryBuilder(
              FundRequest,
              "request",
            )
            .select(
              "COALESCE(SUM(request.amount + COALESCE(request.tax_amount, 0)), 0)",
              "total",
            )
            .where(
              "request.company_id = :companyId",
              {
                companyId,
              },
            )
            .andWhere(
              "request.budget_item_id = :budgetItemId",
              {
                budgetItemId:
                  budgetItem.id,
              },
            )
            .andWhere(
              "request.status IN (:...statuses)",
              {
                statuses: [
                  "pending",
                  "approved",
                ],
              },
            )
            .getRawOne();

        const committedAmount =
          Number(
            commitmentRaw?.total ??
              0,
          );

        /* ================================================
           5. SISA ANGGARAN
        ================================================= */

        const remainingAmount =
          budgetAmount -
          realizedAmount -
          committedAmount;

        if (
          totalAmount >
          remainingAmount
        ) {
          throw new BadRequestException(
            `Anggaran tidak mencukupi. Sisa anggaran yang tersedia Rp ${Math.max(
              remainingAmount,
              0,
            ).toLocaleString("id-ID")}.`,
          );
        }

        /* ================================================
           6. VALIDASI PAJAK DAN KESIAPAN APPROVAL

           Seluruh pengajuan masuk ke Approval Center.
           Pastikan perusahaan memiliki setidaknya satu
           role aktif dengan limit yang mencukupi.
        ================================================= */

        if (dto.tax_type_id) {
          const taxType = await manager.findOne(TaxType, {
            where: { id: dto.tax_type_id, companyId, isActive: true },
          });
          if (!taxType || taxType.category !== "PPN") throw new BadRequestException("Untuk permintaan dana, pilih jenis pajak PPN yang aktif.");
          if (Math.abs(Number(taxType.rate ?? 0) - Number(dto.tax_rate ?? 0)) > 0.0001) {
            throw new BadRequestException("Tarif pajak berubah. Muat ulang pilihan pajak lalu ajukan kembali.");
          }
          const expectedTax = Math.round((requestAmount * Number(taxType.rate ?? 0)) / 100);
          if (Math.abs(expectedTax - taxAmount) > 1) throw new BadRequestException("Nilai pajak tidak sesuai dengan tarif yang dipilih.");
        } else if (taxAmount > 0 || Number(dto.tax_rate ?? 0) > 0) {
          throw new BadRequestException("Jenis pajak wajib dipilih untuk nilai pajak.");
        }

        /* ================================================
           7. CREATE FUND REQUEST
        ================================================= */

        const fundRequest =
          manager.create(
            FundRequest,
            {
              companyId,

              budgetId:
                budget.id,

              budgetItemId:
                budgetItem.id,

              requestedBy:
                userId,

              amount:
                requestAmount,

              taxTypeId: dto.tax_type_id ?? null,
              taxRate: Number(dto.tax_rate ?? 0),
              taxAmount,

              neededDate:
                dto.needed_date,

              description:
                dto.description
                  ?.trim() ||
                null,

              invoiceNumber:
                dto.invoice_number
                  ?.trim() ||
                null,

              receiverName:
                dto.receiver_name.trim(),

              receiverPhone:
                dto.receiver_phone
                  ?.trim() ||
                null,

              paymentMethod:
                dto.payment_method,

              bankName:
                dto.bank_name
                  ?.trim() ||
                null,

              bankAccount:
                dto.bank_account
                  ?.trim() ||
                null,

              bankAccountName:
                dto.bank_account_name
                  ?.trim() ||
                null,

              attachment:
                attachment ??
                null,

              status: "pending",
            },
          );

        const saved =
          await manager.save(
            FundRequest,
            fundRequest,
          );

        const now = new Date();
        const dateCode = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        saved.requestNumber = `PD-${dateCode}-${saved.id.slice(0, 6).toUpperCase()}`;
        await manager.save(FundRequest, saved);

        const menuRows = await manager.query(
          `SELECT id FROM core.menus
           WHERE is_active = TRUE
             AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/keuangan/permintaan-dana'
           ORDER BY is_base_menu DESC, order_number ASC
           LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) {
          throw new ConflictException("Menu Permintaan Dana tidak ditemukan pada konfigurasi menu.");
        }

        const approval = await this.approvalEngine.startApproval({
          company_id: companyId,
          menu_id: String(menuId),
          reference_id: saved.id,
          requester_id: userId,
        }, undefined, manager);

        if (approval.required) {
          return {
            ...saved,
            approval_required: true,
            approval_status: approval.status.toLowerCase(),
            approval_request_id: approval.request_id,
            approval_current_step: approval.current_step ?? null,
          };
        }

        await this.approvalEngine.processWithoutApproval({
          company_id: companyId,
          menu_id: String(menuId),
          reference_id: saved.id,
          requester_id: userId,
        }, manager);

        const processed = await manager.findOne(FundRequest, {
          where: { id: saved.id, companyId },
        });
        return {
          ...processed,
          approval_required: false,
          approval_status: "approved",
          approval_request_id: null,
          approval_current_step: null,
        };

      },
    );
  }

  /* =======================================================
     LIST
  ======================================================= */

  async findAll(
    companyId: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi.",
      );
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT
          fr.id,
          fr.company_id,
          fr.budget_id,
          fr.budget_item_id,
          fr.requested_by,
          fr.amount,
          fr.request_number,
          fr.tax_type_id,
          fr.tax_rate,
          fr.tax_amount,
          fr.needed_date,
          fr.description,
          fr.invoice_number,
          fr.receiver_name,
          fr.receiver_phone,
          fr.payment_method,
          fr.bank_name,
          fr.bank_account,
          fr.bank_account_name,
          fr.attachment,
          fr.status,
          fr.approved_by,
          fr.approved_at,
          fr.rejected_by,
          fr.rejected_at,
          fr.rejection_reason,
          fr.expense_record_id,
          fr.created_at,
          fr.updated_at,

          b.name AS budget_name,
          b.period_month,
          b.period_year,

          bi.expense_category_id,
          bi.allocation_id,
          ec.name AS expense_category_name,

          bi.expense_type_id,

          COALESCE(
            bi.expense_type_name,
            et.name
          ) AS expense_type_name,

          bi.budget_amount,

          COALESCE(
            (
              SELECT
                SUM(br.amount)
              FROM finance.budget_realizations br
              WHERE
                br.budget_item_id =
                  fr.budget_item_id
            ),
            0
          ) AS realization_total

        FROM finance.fund_requests fr

        INNER JOIN finance.budgets b
          ON b.id =
            fr.budget_id

        INNER JOIN finance.budget_items bi
          ON bi.id =
            fr.budget_item_id

        LEFT JOIN finance.expense_categories ec
          ON ec.id =
            bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id =
            bi.expense_type_id

        WHERE
          fr.company_id = $1

        ORDER BY
          fr.created_at DESC
        `,
        [companyId],
      );

    return rows.map(
      (row: any) => ({
        ...row,

        amount:
          Number(
            row.amount ?? 0,
          ),

        tax_amount: Number(row.tax_amount ?? 0),
        total_amount: Number(row.amount ?? 0) + Number(row.tax_amount ?? 0),
        tax_rate: Number(row.tax_rate ?? 0),

        budget_amount:
          Number(
            row.budget_amount ??
              0,
          ),

        realization_total:
          Number(
            row.realization_total ??
              0,
          ),
      }),
    );
  }

  /* =======================================================
     FIND ONE
  ======================================================= */

  async findOne(
    companyId: string,
    id: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi.",
      );
    }

    const rows =
      await this.dataSource.query(
        `
        SELECT
          fr.id,
          fr.company_id,
          fr.budget_id,
          fr.budget_item_id,
          fr.requested_by,

          fr.amount,
          fr.request_number,
          fr.tax_type_id,
          fr.tax_rate,
          fr.tax_amount,
          fr.needed_date,
          fr.description,
          fr.invoice_number,

          fr.receiver_name,
          fr.receiver_phone,

          fr.payment_method,

          fr.bank_name,
          fr.bank_account,
          fr.bank_account_name,

          fr.attachment,

          fr.status,

          fr.approved_by,
          fr.approved_at,

          fr.rejected_by,
          fr.rejected_at,
          fr.rejection_reason,

          fr.expense_record_id,

          fr.created_at,
          fr.updated_at,

          /* ==============================================
             BUDGET
          ============================================== */

          b.name AS budget_name,
          b.period_year,
          b.period_month,
          b.status AS budget_status,

          /* ==============================================
             BUDGET ITEM
          ============================================== */

          bi.expense_category_id,

          ec.name AS expense_category_name,

          bi.expense_type_id,

          COALESCE(
            bi.expense_type_name,
            et.name
          ) AS expense_type_name,

          bi.budget_amount,

          /* ==============================================
             REALISASI
          ============================================== */

          COALESCE(
            (
              SELECT
                SUM(br.amount)
              FROM finance.budget_realizations br
              WHERE
                br.budget_item_id =
                  fr.budget_item_id
            ),
            0
          ) AS realization_total,

          /* ==============================================
             REQUESTER
          ============================================== */

          fr.requested_by AS requester_id,
          u.nama AS requester_name

        FROM finance.fund_requests fr

        INNER JOIN finance.budgets b
          ON b.id =
            fr.budget_id

        INNER JOIN finance.budget_items bi
          ON bi.id =
            fr.budget_item_id

        LEFT JOIN finance.expense_categories ec
          ON ec.id =
            bi.expense_category_id

        LEFT JOIN finance.expense_types et
          ON et.id =
            bi.expense_type_id

        LEFT JOIN core.users u
          ON u.id =
            fr.requested_by

        WHERE
          fr.id = $1
          AND fr.company_id = $2

        LIMIT 1
        `,
        [
          id,
          companyId,
        ],
      );

    if (
      !rows ||
      rows.length === 0
    ) {
      throw new NotFoundException(
        "Permintaan dana tidak ditemukan.",
      );
    }

    const row =
      rows[0];

    const approvalHistory = await this.dataSource.query(
      `SELECT ar.id, ar.status AS request_status, ar.created_at AS request_created_at,
              ar.updated_at AS request_updated_at,
              requester.nama AS requested_by_name,
              ars.status AS step_status, ars.step_order, ars.note, ars.acted_at,
              approver.nama AS approver_name, cr.name AS approver_role_name
       FROM companies.approval_requests ar
       INNER JOIN core.menus menu ON menu.id = ar.menu_id
       LEFT JOIN core.users requester ON requester.id = ar.requester_id
       LEFT JOIN companies.approval_request_steps ars ON ars.approval_request_id = ar.id
       LEFT JOIN core.users approver ON approver.id = ars.approver_id
       LEFT JOIN core.company_roles cr ON cr.id = ars.company_role_id AND cr.company_id = ar.company_id
       WHERE ar.company_id = $1::uuid AND ar.reference_id = $2::uuid
         AND LOWER(TRIM(TRAILING '/' FROM COALESCE(menu.route, ''))) LIKE '%/keuangan/permintaan-dana'
       ORDER BY ar.created_at ASC, ars.step_order ASC`,
      [companyId, id],
    );

    const legacyApprovalHistory = approvalHistory.length
      ? []
      : await this.dataSource.query(
          `SELECT a.status, a.note, a.created_at, a.approved_at,
                  COALESCE(u_req.nama, '-') AS requested_by_name,
                  u_app.nama AS approved_by_name
           FROM companies.approvals a
           LEFT JOIN core.users u_req ON u_req.id = a.requested_by
           LEFT JOIN core.users u_app ON u_app.id = a.approved_by
           WHERE a.company_id = $1::uuid AND a.entity_type = 'fund_request' AND a.entity_id = $2::uuid
           ORDER BY a.created_at ASC`,
          [companyId, id],
        );

    const timeline: any[] = [{
      status: "pending",
      title: "Permintaan diajukan",
      description: null,
      user_name: approvalHistory[0]?.requested_by_name ?? row.requester_name ?? "-",
      created_at: approvalHistory[0]?.request_created_at ?? row.created_at,
    }];
    if (approvalHistory.length) {
      for (const history of approvalHistory) {
        if (["approved", "rejected"].includes(String(history.step_status).toLowerCase()) && history.acted_at) {
          const approved = String(history.step_status).toLowerCase() === "approved";
          timeline.push({
            status: approved ? "approved" : "rejected",
            title: approved ? "Permintaan disetujui" : "Permintaan ditolak",
            description: history.note,
            user_name: history.approver_name ?? history.approver_role_name ?? "Approver",
            created_at: history.acted_at,
          });
        }
      }
      const latestRequest = approvalHistory[approvalHistory.length - 1];
      if (String(latestRequest.request_status).toLowerCase() === "cancelled") {
        timeline.push({
          status: "cancelled",
          title: "Permintaan dibatalkan",
          description: null,
          user_name: latestRequest.requested_by_name ?? row.requester_name ?? "-",
          created_at: latestRequest.request_updated_at,
        });
      }
    } else if (legacyApprovalHistory.length) {
      timeline.splice(0, timeline.length, ...legacyApprovalHistory.flatMap((history: any) => {
        const items = [{
          status: "pending",
          title: "Permintaan diajukan",
          description: null,
          user_name: history.requested_by_name,
          created_at: history.created_at,
        }];
        if (["approved", "rejected"].includes(String(history.status).toLowerCase())) {
          items.push({
            status: history.status,
            title: history.status === "approved" ? "Permintaan disetujui" : "Permintaan ditolak",
            description: history.note,
            user_name: history.approved_by_name,
            created_at: history.approved_at,
          } as any);
        }
        return items;
      }));
    } else if (String(row.status).toLowerCase() === "approved") {
      timeline.push({
        status: "approved",
        title: "Permintaan diproses langsung",
        description: "Approval tidak diaktifkan untuk menu ini.",
        user_name: null,
        created_at: row.approved_at ?? row.updated_at,
      });
    }

    return {
      ...row,

      amount:
        Number(
          row.amount ?? 0,
        ),

      budget_amount:
        Number(
          row.budget_amount ??
            0,
        ),

      realization_total:
        Number(
          row.realization_total ??
            0,
        ),

      attachment_url: row.attachment ? `/company/accounting/fund-requests/${id}/attachment` : null,
      total_amount: Number(row.amount ?? 0) + Number(row.tax_amount ?? 0),
      timeline,
    };
  }

  async getAttachment(companyId: string, id: string) {
    const request = await this.fundRequestRepo.findOne({ where: { id, companyId } });
    if (!request?.attachment) throw new NotFoundException("Lampiran permintaan dana tidak ditemukan.");
    const match = request.attachment.match(/^fund-requests\/([0-9a-f-]+)\/([a-f0-9-]+\.(?:pdf|png|jpe?g|doc|docx))$/i);
    if (!match || match[1] !== companyId) throw new NotFoundException("Lampiran permintaan dana tidak ditemukan.");
    const extension = extname(match[2]).toLowerCase();
    const contentType = extension === ".pdf" ? "application/pdf"
      : extension === ".png" ? "image/png"
      : extension === ".jpg" || extension === ".jpeg" ? "image/jpeg"
      : extension === ".doc" ? "application/msword"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    return { key: request.attachment, fileName: match[2], contentType };
  }

  /* =======================================================
     CANCEL
  ======================================================= */

  async cancel(
    companyId: string,
    userId: string,
    id: string,
  ) {
    if (!companyId) {
      throw new BadRequestException(
        "Company tidak terdeteksi.",
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const rows = await manager.query(
        `SELECT * FROM finance.fund_requests
         WHERE id = $1::uuid AND company_id = $2::uuid
         FOR UPDATE`,
        [id, companyId],
      );
      const request = rows[0];
      if (!request) throw new NotFoundException("Permintaan dana tidak ditemukan.");
      if (request.requested_by !== userId) {
        throw new BadRequestException("Hanya pengaju yang dapat membatalkan permintaan dana ini.");
      }
      if (request.status !== "pending") {
        throw new BadRequestException("Hanya permintaan dana yang masih menunggu persetujuan yang dapat dibatalkan.");
      }

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/keuangan/permintaan-dana'
         ORDER BY is_base_menu DESC, order_number ASC
         LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) throw new NotFoundException("Menu Permintaan Dana tidak ditemukan.");

      const cancelledApproval = await this.approvalEngine.cancelRequest(
        companyId,
        String(menuId),
        id,
        userId,
        manager,
      );
      if (!cancelledApproval) {
        throw new BadRequestException("Request approval tidak ditemukan atau sudah diproses.");
      }
      await manager.update(FundRequest, id, { status: "cancelled" });
      return manager.findOne(FundRequest, { where: { id, companyId } });
    });
  }

}
