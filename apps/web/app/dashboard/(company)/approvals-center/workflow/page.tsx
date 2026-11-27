// ============================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\page.tsx
// ============================================================

import { ApprovalPage } from "@/shared/base-features/approvals-center";

export default function ApprovalCenterPage() {
  return (
    <ApprovalPage
      scope="company"
      title="Approval Center"
      subtitle="Kelola pengajuan yang membutuhkan persetujuan perusahaan."
    />
  );
}
