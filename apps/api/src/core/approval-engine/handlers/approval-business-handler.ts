//=======================================================================
//apps\api\src\core\approval-engine\handlers\approval-business-handler.ts
//=======================================================================

import { EntityManager } from "typeorm";
import { ApprovalRequest } from "../entities/approval-request.entity";
export const APPROVAL_BUSINESS_HANDLERS = "APPROVAL_BUSINESS_HANDLERS";
export type ApprovalBusinessOutcome = "approved" | "rejected";
export interface ApprovalRequestDisplayContext {
  company_id: string;
  menu_id: string;
  reference_id: string;
  menu_label?: string | null;
}

export interface ApprovalBusinessActionContext {
  actor_user_id?: string | null;
  note?: string | null;
}

/** Contract implemented by each business module integrated with Approval Engine. */
export interface ApprovalBusinessHandler {
  supportsRoute(route: string): boolean;
  getEntityType(): string;
  /** Disambiguates handlers that share a menu route. */
  supportsRequest?(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<boolean>;
  process(
    manager: EntityManager,
    request: ApprovalRequest,
    outcome: ApprovalBusinessOutcome,
    action?: ApprovalBusinessActionContext,
  ): Promise<unknown>;
  validateActor?(
    manager: EntityManager,
    request: ApprovalRequest,
    actorUserId: string,
  ): Promise<void>;
  getRequestTitle?(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<string | null>;
  getRequestDetails?(
    manager: EntityManager,
    context: ApprovalRequestDisplayContext,
  ): Promise<Record<string, unknown> | null>;
  afterCommit?(
    result: unknown,
  ): Promise<Record<string, unknown> | void>;
}
