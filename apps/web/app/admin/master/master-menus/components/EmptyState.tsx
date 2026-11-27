//======================================================
// apps\web\app\admin\master\master-menus\components\EmptyState.tsx
//======================================================

"use client";

import {
  FolderTree,
} from "lucide-react";

import EmptyStateBase from "@/components/ui/common/EmptyState";

export default function EmptyState() {

  return (

    <EmptyStateBase
      variant="default"

      icon={
        <FolderTree
          className="
            h-10
            w-10
          "
        />
      }

      title="Belum Ada Level Menu"

      description="
        Mulailah dengan membuat Level Menu terlebih dahulu.
        Setelah Level dibuat, Anda dapat menambahkan Master
        Menu pada setiap Level.
      "

    />

  );
}