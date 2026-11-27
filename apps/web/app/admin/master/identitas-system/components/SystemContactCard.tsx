// ============================================================
// apps/web/app/admin/master/identitas-system/components/SystemContactCard.tsx
// ============================================================

"use client";

import {
  Globe,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";

import type { SystemCompany } from "../types/system-identity.types";

interface Props {
  data: SystemCompany;
}

export default function SystemContactCard({
  data,
}: Props) {
  const items = [
    {
      label: "Alamat",
      value: data.alamat,
      icon: MapPin,
    },
    {
      label: "Telepon",
      value: data.telepon,
      icon: Phone,
    },
    {
      label: "Email",
      value: data.email,
      icon: Mail,
    },
    {
      label: "Website",
      value: data.website,
      icon: Globe,
    },
  ];

  return (
    <GlassCard className="p-6">

      <SectionTitle title="Informasi Kontak" />

      <div className="mt-5 space-y-5">

        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex gap-3"
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--primary)]
                "
              >
                <Icon size={16} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.1em]
                    text-[var(--text-muted)]
                  "
                >
                  {item.label}
                </p>

                <p
                  className="
                    mt-1
                    break-words
                    text-sm
                    font-medium
                    text-[var(--fg)]
                  "
                >
                  {item.value || "-"}
                </p>
              </div>
            </div>
          );
        })}

      </div>
    </GlassCard>
  );
}