//=====================================================
// D:\aruna\apps\web\app\dashboard\organizer\layout.tsx
//======================================================

import SubHeaderEvent from "@/components/subheader/SubHeaderOrganizer";
import React from "react";

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SubHeaderEvent />

      {/* OFFSET PAS – JANGAN LEBIH */}
      <div className="pt-[60px] px-1 py-4">
        {children}
      </div>
    </>
  );
}
