//==========================================================================
//apps\web\shared\base-features\approvals-center\components\ApprovalPage.tsx
//==========================================================================
"use client";

import SystemApprovalQueue from "../legacy/components/ApprovalPage";
import EngineApprovalPage from "./EngineApprovalPage";

type ApprovalScope = "company" | "system";

interface Props {
  scope: ApprovalScope;
  title?: string;
  subtitle?: string;
}

export default function ApprovalPage({
  scope,
  title,
  subtitle,
}: Props) {
  if (scope === "system") {
    return (
      <SystemApprovalQueue
        scope="system"
        title={title ?? "Approval System"}
        subtitle={subtitle}
      />
    );
  }

  return (
    <EngineApprovalPage
      scope="company"
      title={title ?? "Approval Center"}
      subtitle={subtitle}
    />
  );
}
