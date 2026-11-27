//=============================================================================
//apps\api\src\core\approval-engine\handlers\anggota-mutasi-approval.handler.ts
//=============================================================================
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
import {
  ApprovalBusinessActionContext,
  ApprovalBusinessHandler,
  ApprovalBusinessOutcome,
  ApprovalRequestDisplayContext,
} from "./approval-business-handler";

@Injectable()
export class AnggotaMutasiApprovalHandler implements ApprovalBusinessHandler {
  supportsRoute(route: string): boolean {
    return route.endsWith("/anggota-shu/mutasi") ||
      route.includes("/anggota-shu/mutasi/");
  }

  getEntityType(): string {
    return "anggota_mutasi";
  }

  async getRequestTitle(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<string | null> {
    const rows = await manager.query(
      `SELECT mutation.nomor_mutasi, mutation.jenis_mutasi, mutation.tanggal_efektif,
              member.nama AS member_name, member.nomor_anggota
       FROM koperasi.anggota_mutasi mutation
       INNER JOIN koperasi.anggota member
         ON member.id = mutation.anggota_id AND member.company_id = $2::uuid
       WHERE mutation.id = $1::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    const typeLabel: Record<string, string> = {
      masuk: "Mutasi Anggota Masuk",
      keluar: "Mutasi Anggota Keluar",
      perubahan_status: "Perubahan Status Anggota",
    };
    return [typeLabel[row.jenis_mutasi] ?? "Mutasi Anggota", row.member_name, row.nomor_mutasi]
      .filter(Boolean)
      .join(" · ");
  }

  async getRequestDetails(manager: EntityManager, context: ApprovalRequestDisplayContext): Promise<Record<string, unknown> | null> {
    const rows = await manager.query(
      `SELECT mutation.id, mutation.nomor_mutasi, mutation.jenis_mutasi,
              mutation.status_sebelum, mutation.status_sesudah,
              mutation.tanggal_efektif, mutation.alasan, mutation.keterangan,
              mutation.status_approval, mutation.created_at, mutation.created_by,
              member.nama AS member_name, member.nomor_anggota, member.email,
              member.status AS current_member_status
       FROM koperasi.anggota_mutasi mutation
       INNER JOIN koperasi.anggota member
         ON member.id = mutation.anggota_id AND member.company_id = $2::uuid
       WHERE mutation.id = $1::uuid
       LIMIT 1`,
      [context.reference_id, context.company_id],
    );
    const row = rows?.[0];
    if (!row) return null;
    return {
      id: String(row.id),
      nomor_mutasi: row.nomor_mutasi,
      jenis_mutasi: row.jenis_mutasi,
      status_sebelum: row.status_sebelum ?? null,
      status_sesudah: row.status_sesudah,
      tanggal_efektif: row.tanggal_efektif,
      alasan: row.alasan ?? null,
      keterangan: row.keterangan ?? null,
      status_approval: row.status_approval,
      anggota: {
        nama: row.member_name,
        nomor_anggota: row.nomor_anggota,
        email: row.email ?? null,
        status_saat_ini: row.current_member_status,
      },
      created_by: row.created_by ? String(row.created_by) : null,
      created_at: row.created_at,
    };
  }

  async validateActor(manager: EntityManager, request: ApprovalRequest, actorUserId: string): Promise<void> {
    const rows = await manager.query(
      `SELECT mutation.status_approval, mutation.created_by
       FROM koperasi.anggota_mutasi mutation
       INNER JOIN koperasi.anggota member
         ON member.id = mutation.anggota_id AND member.company_id = $2::uuid
       WHERE mutation.id = $1::uuid
       FOR UPDATE OF mutation, member`,
      [request.reference_id, request.company_id],
    );
    const mutation = rows?.[0];
    if (!mutation) throw new NotFoundException("Pengajuan mutasi anggota tidak ditemukan.");
    if (String(mutation.created_by ?? "") === String(actorUserId)) {
      throw new ForbiddenException("Pengaju tidak dapat menyetujui atau menolak pengajuannya sendiri.");
    }
    if (mutation.status_approval !== "pending") {
      throw new BadRequestException("Pengajuan mutasi anggota tidak lagi menunggu persetujuan.");
    }
  }

  async process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action: ApprovalBusinessActionContext = {},
  ) {
    const rows = await manager.query(
      `SELECT mutation.id, mutation.anggota_id, mutation.jenis_mutasi,
              mutation.status_sebelum, mutation.status_sesudah,
              mutation.tanggal_efektif, mutation.status_approval,
              member.status AS member_status
       FROM koperasi.anggota_mutasi mutation
       INNER JOIN koperasi.anggota member
         ON member.id = mutation.anggota_id AND member.company_id = $2::uuid
       WHERE mutation.id = $1::uuid
       FOR UPDATE OF mutation, member`,
      [request.reference_id, request.company_id],
    );
    const mutation = rows?.[0];
    if (!mutation) throw new NotFoundException("Pengajuan mutasi anggota tidak ditemukan.");

    const directProcessing = !action.actor_user_id;
    const expectedStatus = directProcessing ? "draft" : "pending";
    if (mutation.status_approval !== expectedStatus) {
      throw new BadRequestException("Status pengajuan mutasi anggota sudah berubah atau tidak dapat diproses.");
    }

    if (outcome === "rejected") {
      const rejected = await manager.query(
        `UPDATE koperasi.anggota_mutasi
         SET status_approval = 'rejected'
         WHERE id = $1::uuid AND status_approval = 'pending'
         RETURNING id, status_approval`,
        [request.reference_id],
      );
      if (!rejected?.[0]) throw new BadRequestException("Status pengajuan mutasi anggota gagal diperbarui.");
      return rejected[0];
    }

    const expectedMemberStatus = this.toMemberStatus(mutation.status_sebelum);
    if (expectedMemberStatus && String(mutation.member_status) !== expectedMemberStatus) {
      throw new BadRequestException("Status anggota telah berubah sejak draf mutasi dibuat. Perbarui draf sebelum mengajukan kembali.");
    }

    const nextMemberStatus = this.toMemberStatus(mutation.status_sesudah);
    if (!nextMemberStatus) throw new BadRequestException("Status tujuan mutasi tidak valid.");

    const memberUpdate = await manager.query(
      `UPDATE koperasi.anggota
       SET status = $1,
           tanggal_keluar = CASE WHEN $1 = 'keluar' THEN $2::date ELSE NULL END,
           updated_at = NOW()
       WHERE id = $3::uuid AND company_id = $4::uuid
       RETURNING id, status, tanggal_keluar`,
      [nextMemberStatus, mutation.tanggal_efektif, mutation.anggota_id, request.company_id],
    );
    if (!memberUpdate?.[0]) throw new BadRequestException("Status anggota gagal diperbarui.");

    const updated = await manager.query(
      `UPDATE koperasi.anggota_mutasi
       SET status_approval = 'approved'
       WHERE id = $1::uuid AND status_approval = $2
       RETURNING id, jenis_mutasi, status_sesudah, tanggal_efektif, status_approval`,
      [request.reference_id, expectedStatus],
    );
    if (!updated?.[0]) throw new BadRequestException("Status mutasi anggota gagal diperbarui.");
    return { ...updated[0], anggota: memberUpdate[0] };
  }

  private toMemberStatus(status?: string | null): string | null {
    switch (String(status ?? "").toLowerCase()) {
      case "aktif": return "aktif";
      case "pasif": return "nonaktif";
      case "keluar": return "keluar";
      default: return null;
    }
  }
}
