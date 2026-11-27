import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";

import { JabatanRepository } from "./repositories/jabatan.repository";
import { Jabatan } from "./entities/jabatan.entity";
import { DataSource } from "typeorm";
import { CreateJabatanDto } from "./dto/create-jabatan.dto";
import { UpdateJabatanDto } from "./dto/update-jabatan.dto";
import { ApprovalEngineService } from "../../core/approval-engine/approval-engine.service";

import * as argon2 from "argon2";

@Injectable()
export class JabatanService {
  constructor(
    private readonly repo: JabatanRepository,
    private readonly dataSource: DataSource,
    private readonly approvalEngine: ApprovalEngineService,
  ) {}

  // ================= LIST =================

  list(companyId: string) {
    return this.repo.list(companyId);
  }

  // ================= CREATE =================

  async create(
    companyId: string,
    userId: string,
    dto: CreateJabatanDto,
  ) {
    if (!userId) {
      throw new BadRequestException("User pengaju tidak ditemukan.");
    }

    return this.dataSource.transaction(async (manager) => {
      const jabatan = manager.create(Jabatan, {
        company_id: companyId,
        name: dto.name,
        description: dto.description,
        is_active: false,
      });
      const saved = await manager.save(jabatan);
      await manager.query(
        `UPDATE companies.company_jabatan
         SET status = 'pending'
         WHERE id = $1::uuid AND company_id = $2::uuid`,
        [saved.id, companyId],
      );

      const menuRows = await manager.query(
        `SELECT id FROM core.menus
         WHERE is_active = TRUE
           AND (
             LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur$'
             OR LOWER(TRIM(COALESCE(key, ''))) IN ('jabatan-struktur', 'jabatan_struktur')
             OR LOWER(TRIM(COALESCE(label, ''))) = 'jabatan & struktur'
           )
         ORDER BY is_base_menu DESC, order_number ASC LIMIT 1`,
      );
      const menuId = menuRows?.[0]?.id;
      if (!menuId) {
        throw new ConflictException("Menu Jabatan & Struktur tidak ditemukan pada konfigurasi menu.");
      }

      const approvalContext = {
        company_id: companyId,
        menu_id: menuId,
        reference_id: saved.id,
        requester_id: userId,
      };
      const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);

      if (!approval.required) {
        await this.approvalEngine.processWithoutApproval(approvalContext, manager);
        return {
          ...saved,
          is_active: true,
          status: "approved",
          approval_status: "approved",
          approval_request_id: null,
          approval_current_step: null,
        };
      }
      if (!approval.request_id) {
        throw new ConflictException("Pengajuan approval Jabatan belum dapat dibuat.");
      }

      return {
        ...saved,
        status: "pending",
        approval_status: "pending",
        approval_request_id: approval.request_id,
        approval_current_step: approval.current_step ?? null,
      };
    });
  }

  // ================= DETAIL =================

  async detail(
    companyId: string,
    id: string,
  ) {
    const data =
      await this.repo.detail(
        companyId,
        id,
      );

    if (!data) {
      throw new NotFoundException(
        "Jabatan tidak ditemukan",
      );
    }

    return data;
  }

  // ================= UPDATE =================

  async update(
    companyId: string,
    id: string,
    userId: string,
    dto: UpdateJabatanDto,
  ) {
    const current = await this.repo.detail(companyId, id);
    if (!current) throw new NotFoundException("Jabatan tidak ditemukan");

    const currentStatus = String(current.approval_status ?? "draft").toLowerCase();
    if (["rejected", "draft", "waiting_approval"].includes(currentStatus)) {
      return this.dataSource.transaction(async (manager) => {
        const repository = manager.getRepository(Jabatan);
        const jabatan = await repository.findOne({ where: { id, company_id: companyId } });
        if (!jabatan) throw new NotFoundException("Jabatan tidak ditemukan");
        if (dto.name !== undefined) jabatan.name = dto.name;
        if (dto.description !== undefined) jabatan.description = dto.description;
        const saved = await repository.save(jabatan);
        await manager.query(
          `UPDATE companies.company_jabatan SET status = 'pending', is_active = FALSE, updated_at = NOW()
           WHERE id = $1::uuid AND company_id = $2::uuid`,
          [id, companyId],
        );

        const menuRows = await manager.query(
          `SELECT id FROM core.menus
           WHERE is_active = TRUE
             AND (
               LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) ~ '(^|/)hr-payroll/jabatan-struktur$'
               OR LOWER(TRIM(COALESCE(key, ''))) IN ('jabatan-struktur', 'jabatan_struktur')
               OR LOWER(TRIM(COALESCE(label, ''))) = 'jabatan & struktur'
             )
           ORDER BY is_base_menu DESC, order_number ASC LIMIT 1`,
        );
        const menuId = menuRows?.[0]?.id;
        if (!menuId) throw new ConflictException("Menu Jabatan & Struktur tidak ditemukan pada konfigurasi menu.");

        const approvalContext = {
          company_id: companyId,
          menu_id: menuId,
          reference_id: id,
          requester_id: userId,
        };
        const approval = await this.approvalEngine.startApproval(approvalContext, undefined, manager);
        if (!approval.required) {
          await this.approvalEngine.processWithoutApproval(approvalContext, manager);
          return {
            ...saved,
            is_active: true,
            status: "approved",
            approval_status: "approved",
            approval_request_id: null,
          };
        }
        if (!approval.request_id) {
          throw new ConflictException("Pengajuan approval Jabatan belum dapat dibuat.");
        }
        return { ...saved, status: "pending", approval_status: "pending", approval_request_id: approval.request_id };
      });
    }

    const jabatan =
      await this.repo.update(
        companyId,
        id,
        dto,
      );

    if (!jabatan) {
      throw new NotFoundException(
        "Jabatan tidak ditemukan",
      );
    }

    return jabatan;
  }

  // ================= DELETE TANPA PASSWORD =================

  async remove(
    companyId: string,
    id: string,
  ) {
    const used =
      await this.repo.isUsed(id);

    if (used) {
      throw new ForbiddenException(
        "Jabatan masih digunakan",
      );
    }

    await this.repo.remove(
      companyId,
      id,
    );

    return {
      ok: true,
    };
  }

  // ================= DELETE DENGAN PASSWORD =================

  async removeWithPassword(
    companyId: string,
    id: string,
    password: string,
    user: any,
  ) {
    if (!password?.trim()) {
      throw new BadRequestException(
        "Password wajib diisi",
      );
    }

    if (user.role !== "owner") {
      throw new ForbiddenException(
        "Hanya owner yang boleh menghapus jabatan",
      );
    }

    const userData =
      await this.repo.findUserById(
        user.id,
      );

    if (!userData) {
      throw new ForbiddenException(
        "User tidak ditemukan",
      );
    }

    const valid =
      await argon2.verify(
        userData.password_hash,
        password,
      );

    if (!valid) {
      throw new ForbiddenException(
        "Password salah",
      );
    }

    const used =
      await this.repo.isUsed(id);

    if (used) {
      throw new ForbiddenException(
        "Jabatan masih digunakan",
      );
    }

    await this.repo.remove(
      companyId,
      id,
    );

    return {
      ok: true,
    };
  }
}
