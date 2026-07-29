//=====================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\konstruksi\pengaturan\akun-bank\page.tsx
//=====================================================================================

"use client";

import { useParams } from "next/navigation";
import UnitBankAccountSelectorSection from "@/components/company/units/setting/UnitBankAccountSelectorSection";

export default function KonstruksiBankAccountsPage() {
  const params = useParams();

  const unitId = params?.unitId as string;     // dari route
  const companyId = params?.companyId as string; // pastikan route bawa ini

  return (
    <UnitBankAccountSelectorSection
      showHeader={true}
      unitId={unitId}
      companyId={companyId}
    />
  );
}
