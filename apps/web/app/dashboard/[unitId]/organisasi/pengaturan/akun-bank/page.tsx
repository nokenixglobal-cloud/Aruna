//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\akun-bank\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import UnitBankAccountSelectorSection from "@/components/company/units/setting/UnitBankAccountSelectorSection";

export default function JasaProduksiBankAccountsPage() {
  const params = useParams();

  const unitId = params?.unitId as string;     
  const companyId = params?.companyId as string; 

  return (
    <UnitBankAccountSelectorSection
      showHeader={true}
      unitId={unitId}
      companyId={companyId}
    />
  );
}
