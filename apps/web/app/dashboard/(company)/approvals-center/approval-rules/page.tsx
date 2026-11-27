//==========================================================================
//apps\web\app\dashboard\(company)\approvals-center\approval-rules\page.tsx
//==========================================================================
import { redirect } from "next/navigation";

/** Compatibility route for menus/bookmarks that still point to Approval Rules. */
export default function ApprovalRulesRedirectPage() {
  redirect("/dashboard/approvals-center/approval-config");
}
