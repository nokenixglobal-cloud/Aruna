"use client";

import { Wallet } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";

export default function CompanyTypePricingEmpty() {
  return <GlassCard className="px-6 py-14"><EmptyState title="Harga Company Type belum diatur" description="Atur harga bulanan atau tahunan untuk Company Type agar dapat dimasukkan ke perhitungan onboarding." icon={<Wallet size={24} />} /></GlassCard>;
}
