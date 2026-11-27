//======================================================================================================
//apps\web\app\dashboard\(company)\company-profile\kepemilikan\components\CompanyOwnershipEmptyState.tsx
//======================================================================================================
"use client";

import { Users } from 'lucide-react';
import EmptyState from '@/components/ui/common/EmptyState';

export default function CompanyOwnershipEmptyState() {
  return <EmptyState variant="dashed" icon={<Users size={28} />} title="Belum Ada Data Kepemilikan" description="Catat identitas pemilik di sini. Kontribusi modalnya akan dihitung otomatis setelah transaksi modal dicatat." />;
}
