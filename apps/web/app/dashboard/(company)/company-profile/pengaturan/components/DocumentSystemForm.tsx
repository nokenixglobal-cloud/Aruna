//=============================================================================================
// apps\web\app\dashboard\(company)\company-profile\pengaturan\components\DocumentSystemForm.tsx
//=============================================================================================

"use client";

import FormSection from "@/components/ui/forms/FormSection";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function DocumentSystemForm() {
  return (
    <div className="space-y-6">

      <FormSection title="Format Penomoran Dokumen">
        <TextInput label="Prefix Invoice" placeholder="INV" />
        <TextInput label="Prefix Surat Jalan" placeholder="SJ" />
        <SearchableSelect label="Format Nomor" />
      </FormSection>

      <FormSection title="Template Dokumen">
        <UploadGalleryField label="Upload Template Dokumen" />
      </FormSection>

      <div className="pt-4 flex justify-center">
        <ActionButton label="Simpan Pengaturan Dokumen" />
      </div>

    </div>
  );
}
