//======================================
// apps\web\app\admin\approvals\page.tsx
//======================================

"use client";

import AdminGuard from "../adminGuard";

import {
  ApprovalPage,
} from "@/shared/base-features/approvals-center";

export default function AdminApprovals() {
  return (
    <AdminGuard>
      <ApprovalPage
        scope="system"
        title="Approval System"
        subtitle="Admin Pusat dapat memverifikasi lintas wilayah sesuai hak akses role; Admin Regional dibatasi wilayah tugasnya. Persetujuan aktivasi setelah pembayaran tetap dilakukan Super Admin."
      />
    </AdminGuard>
  );
}
