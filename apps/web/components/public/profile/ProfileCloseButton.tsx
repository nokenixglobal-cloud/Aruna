//===================================================================
// D:\aruna\apps\web\components\public\profile\ProfileCloseButton.tsx
//===================================================================

"use client";

import { useRouter } from "next/navigation";
import IconAction from "@/components/ui/buttons/IconAction";

export default function ProfileCloseButton() {
  const router = useRouter();

  return (
    <IconAction onClick={() => router.push("/products")} />
  );
}
