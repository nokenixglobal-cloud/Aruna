//==============================================================
//apps\api\src\core\approval-engine\approval-handler.registry.ts
//==============================================================
import { Inject, Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";
import {
  APPROVAL_BUSINESS_HANDLERS,
  ApprovalBusinessHandler,
  ApprovalRequestDisplayContext,
} from "./handlers/approval-business-handler";

@Injectable()
export class ApprovalHandlerRegistry {
  private readonly handlers: ApprovalBusinessHandler[];

  constructor(
    @Inject(APPROVAL_BUSINESS_HANDLERS)
    handlers: ApprovalBusinessHandler[],
  ) {
    this.handlers = handlers;
  }

  resolve(routeValue?: string | null): ApprovalBusinessHandler | undefined {
    const route = this.normalizeRoute(routeValue);
    return this.handlers.find((handler) => handler.supportsRoute(route));
  }

  async resolveForRequest(
    manager: EntityManager,
    routeValue: string | null | undefined,
    context: ApprovalRequestDisplayContext,
  ): Promise<ApprovalBusinessHandler | undefined> {
    const route = this.normalizeRoute(routeValue);
    const candidates = this.handlers.filter((handler) => handler.supportsRoute(route));
    if (candidates.length <= 1) return candidates[0];

    const matches: ApprovalBusinessHandler[] = [];
    for (const handler of candidates) {
      if (handler.supportsRequest && await handler.supportsRequest(manager, context)) {
        matches.push(handler);
      }
    }
    return matches.length === 1 ? matches[0] : undefined;
  }

  entityType(routeValue?: string | null): string {
    const route = this.normalizeRoute(routeValue);
    return this.resolve(route)?.getEntityType() ?? (route || "approval_request");
  }

  private normalizeRoute(routeValue?: string | null): string {
    return String(routeValue ?? "").trim().toLowerCase().replace(/\/+$/, "");
  }
}
