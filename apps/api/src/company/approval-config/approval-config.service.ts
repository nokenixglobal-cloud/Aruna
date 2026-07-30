//======================================================
// apps\api\src\company\approval-config\approval-config.service.ts
//======================================================

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ApprovalConfig } from "./entities/approval-config.entity";
import { UpdateApprovalConfigDto } from "./dto/update-approval-config.dto";

@Injectable()
export class ApprovalConfigService {

  constructor(
    @InjectRepository(ApprovalConfig)
    private repo: Repository<ApprovalConfig>,
  ) {}

  async getByCompany(companyId: string) {
    return this.repo.find({
      where: { companyId },
    });
  }

  async update(companyId: string, dto: UpdateApprovalConfigDto) {

    let config = await this.repo.findOne({
      where: {
        companyId,
        menuId: dto.menu_id,
      },
    });

    if (!config) {
      config = this.repo.create({
        companyId,
        menuId: dto.menu_id,
      });
    }

    config.needApproval = dto.need_approval ?? false;
    config.approvalLevel = dto.approval_level ?? 0;
    config.workflowMode = dto.workflow_mode ?? "SEQ";

    return this.repo.save(config);
  }

}