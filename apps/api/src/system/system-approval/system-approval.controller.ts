//=========================================================
// apps\api\src\system\system-approval\system-approval.controller.ts
//=========================================================

import {
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { SystemApprovalService } from './system-approval.service';
import { AdminGuard } from '../admin/admin.guard';

@Controller('system/admin')
@UseGuards(AdminGuard)
export class SystemApprovalController {
  constructor(private readonly service: SystemApprovalService) {}

  // ==============================
  // GET /admin/waiting-approvals
  // ==============================
  @Get('waiting-approvals')
  async getWaiting() {
    return this.service.getWaitingCompanyApprovals();
  }

  // ==============================
  // GET /admin/approvals  (UNIVERSAL)
  // ==============================
  @Get('approvals')
  async getAllPending() {
    return this.service.getAllPendingApprovals();
  }

  // ==============================
  // GET /admin/approvals/:id (DETAIL)
  // ==============================
  @Get('approvals/:id')
  async getApprovalDetail(@Param('id') id: string) {
    const approvalId = parseInt(id, 10);
    if (isNaN(approvalId)) {
      throw new NotFoundException('ID approval tidak valid');
    }

    return this.service.getApprovalDetail(approvalId);
  }

  // ==============================
  // POST /admin/approve-organizer/:id
  // ==============================
  @Post('approve-organizer/:id')
  async approveOrganizer(@Param('id') id: string, @Req() req: any) {
    const adminId = req.user?.id;
    if (!adminId) {
      throw new NotFoundException('Admin tidak terdeteksi');
    }

    const approvalId = parseInt(id, 10);
    if (isNaN(approvalId)) {
      throw new NotFoundException('ID approval tidak valid');
    }

    const result = await this.service.approveOrganizer(approvalId, adminId);

    if (!result) {
      throw new NotFoundException('Approval organizer tidak ditemukan atau sudah diproses');
    }

    return {
      success: true,
      message: 'Organizer berhasil di-approve',
      data: result,
    };
  }

  // ==============================
  // POST /admin/approve-event/:id
  // ==============================
  @Post('approve-event/:id')
  async approveEvent(@Param('id') id: string, @Req() req: any) {
    const adminId = req.user?.id;
    if (!adminId) {
      throw new NotFoundException('Admin tidak terdeteksi');
    }

    const approvalId = parseInt(id, 10);
    if (isNaN(approvalId)) {
      throw new NotFoundException('ID approval tidak valid');
    }

    const result = await this.service.approveEvent(approvalId, adminId);

    if (!result) {
      throw new NotFoundException('Approval event tidak ditemukan atau sudah diproses');
    }

    return {
      success: true,
      message: 'Event berhasil di-approve & dipublish',
      data: result,
    };
  }

  // ==============================
  // GET /admin/organizers
  // ==============================
  @Get('organizers')
  async getOrganizers() {
    return this.service.getApprovedOrganizers();
  }

  // ==============================
  // POST /admin/approve-company/:id
  // ==============================
  @Post('approve-company/:id')
  async approve(@Param('id') id: string, @Req() req: any) {
    const adminId = req.user?.id;
    if (!adminId) {
      throw new NotFoundException('Admin tidak terdeteksi');
    }

    const approvalId = parseInt(id, 10);
    if (isNaN(approvalId)) {
      throw new NotFoundException('ID approval tidak valid');
    }

    const result = await this.service.approveCompany(approvalId, adminId);

    if (!result) {
      throw new NotFoundException('Approval tidak ditemukan atau sudah diproses');
    }

    return {
      success: true,
      message: 'Company berhasil di-approve',
      data: result,
    };
  }
}
