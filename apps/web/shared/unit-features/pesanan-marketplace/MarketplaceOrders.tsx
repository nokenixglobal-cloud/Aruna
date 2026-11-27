//==========================================================
//apps\web\shared\unit-features\pesanan-marketplace\MarketplaceOrders.tsx
//==========================================================

"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import QuickAction from "@/components/ui/buttons/QuickAction";
import type { MarketplaceOrdersProps } from "./types/MarketplaceOrders.types";
import MarketplaceOrderList from "./components/MarketplaceOrderList";
import { useMarketplaceOrders } from "./hooks/MarketplaceOrders.hooks";

export default function MarketplaceOrders({
  mode,
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  backUrl,
  itemLabel = "Pesanan Marketplace",
}: MarketplaceOrdersProps) {
  const router = useRouter();
  const { orders, summary, filter, setFilter, loading, error, reload } = useMarketplaceOrders(mode, entityId, fetchUrl);
  const handleBack = () => backUrl ? router.push(backUrl) : router.back();

  return (
    <div className="min-h-screen space-y-6 px-3 pb-32 text-[var(--fg)] sm:px-4">
      {showHeader && (
        <PageHeader
          title={itemLabel}
          subtitle={`Pesanan pembeli marketplace untuk ${entityLabel}`}
          icon={<ShoppingBag size={20} />}
          badge={mode === "TENANT" ? "Tenant" : "Unit Usaha"}
          gradient
          className="mt-6"
          actions={<QuickAction label="Kembali" icon={ArrowLeft} onClick={handleBack} variant="secondary" />}
        />
      )}
      <MarketplaceOrderList
        contextUuid={entityId}
        orders={orders}
        summary={summary}
        entityLabel={entityLabel}
        filter={filter}
        loading={loading}
        error={error}
        onFilterChange={(nextFilter) => setFilter(nextFilter)}
        onRetry={() => void reload()}
      />
    </div>
  );
}
