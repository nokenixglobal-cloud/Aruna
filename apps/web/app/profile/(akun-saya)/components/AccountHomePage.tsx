//===============================================================
//apps\web\app\profile\(akun-saya)\components\AccountHomePage.tsx
//===============================================================
"use client";

import { useState } from "react";
import { Heart, LifeBuoy, Package, TicketPercent } from "lucide-react";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import OrdersPage from "../orders/page";
import VouchersPage from "../vouchers/page";
import WishlistPage from "../wishlist/page";
import HelpPage from "../help/page";

type AccountModule = "orders" | "vouchers" | "wishlist" | "help";

const modules = [
  { value: "orders", label: "Pesanan", icon: <Package size={15} /> },
  { value: "vouchers", label: "Voucher", icon: <TicketPercent size={15} /> },
  { value: "wishlist", label: "Wishlist", icon: <Heart size={15} /> },
  { value: "help", label: "Bantuan", icon: <LifeBuoy size={15} /> },
] as const;

export default function AccountHomePage() {
  const [activeModule, setActiveModule] = useState<AccountModule>("orders");

  return (
    <div className="space-y-5 pb-8">
      <SegmentedControl<AccountModule>
        options={[...modules]}
        value={activeModule}
        onChange={setActiveModule}
        ariaLabel="Modul Akun Saya"
        size="sm"
      />

      <section aria-label={modules.find((item) => item.value === activeModule)?.label}>
        {activeModule === "orders" && <OrdersPage />}
        {activeModule === "vouchers" && <VouchersPage />}
        {activeModule === "wishlist" && <WishlistPage />}
        {activeModule === "help" && <HelpPage />}
      </section>
    </div>
  );
}
