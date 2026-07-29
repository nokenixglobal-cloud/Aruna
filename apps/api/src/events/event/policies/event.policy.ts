//============================================================
// D:\aruna\apps\api\src\events\event\policies\event.policy.ts
//============================================================

import { EventStatus } from "../enums/event-status.enum";
import { ApprovalStatus } from "../enums/approval-status.enum";

export class EventPolicy {
  static canEdit(event) {
    return event.status !== EventStatus.ENDED;
  }

  static canPublish(event) {
    return event.approval_status === ApprovalStatus.APPROVED;
  }
}
