//===================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\components\BankForm.tsx
//===================================================================================

"use client";

import { useState } from "react";
import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function BankForm() {
  const [isPrimary, setIsPrimary] = useState(false);

  return (
    <div className="space-y-6">

      <FormSection title="Data Rekening Bank">
        <TextInput label="Nama Bank" />
        <TextInput label="Nomor Rekening" />
        <TextInput label="Atas Nama" />
        <SearchableSelect label="Mata Uang" />

        <CheckboxFilterItem
          label="Jadikan Rekening Utama"
          checked={isPrimary}
          onChange={(checked) => setIsPrimary(checked)}
        />
      </FormSection>

      <div className="pt-4 flex justify-center">
        <ActionButton label="Simpan Rekening" />
      </div>

    </div>
  );
}