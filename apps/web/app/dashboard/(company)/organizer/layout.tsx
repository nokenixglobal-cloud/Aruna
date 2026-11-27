//============================================
// apps/web/app/dashboard/organizer/layout.tsx
//============================================

import React from "react";

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (

    <div className="px-1 py-4">

      {children}

    </div>

  );

}