//============================================================
//apps\web\app\(public)\tenan-unit\_components\StoreHeader.tsx
//============================================================

"use client";

import { ArrowLeft, Building2, Store } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import type { StoreOwnerType } from "../_types/store.types";

export default function StoreHeader({
  ownerType,
  name,
  tagline,
  description,
  logo,
}: {
  ownerType: StoreOwnerType;
  name: string;
  tagline?: string | null;
  description?: string | null;
  logo: string | null;
}) {
  return (
    <PageHeader
      title={name}
      highlight={tagline || undefined}
      highlightClassName="inline-block max-w-[32ch] align-middle break-words text-base font-semibold leading-snug tracking-normal sm:text-lg"
      subtitle={description || (ownerType === "unit" ? "Etalase publik unit usaha" : "Etalase publik tenant")}
      icon={logo ? (
        <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-[var(--card)]">
          <img src={logo} alt={`Logo ${name}`} className="h-full w-full object-contain p-1" />
        </span>
      ) : ownerType === "unit" ? Building2 : Store}
      actions={<QuickAction href="/products" label="Kembali ke produk" icon={ArrowLeft} variant="secondary" size="md" />}
      className="!rounded-[2rem]"
    />
  );
}
