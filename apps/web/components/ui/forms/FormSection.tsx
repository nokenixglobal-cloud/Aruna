//======================================================
// D:\aruna\apps\web\components\ui\forms\FormSection.tsx
//======================================================


"use client";

import SectionTitle from "@/components/ui/common/SectionTitle";

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}

export default function FormSection({ title, children }: FormSectionProps) {
  return (
    <div className="space-y-6">
      <SectionTitle title={title} />
      {children}
    </div>
  );
}
