//=========================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\hooks\usePublicRFQMarketplace.ts
//=========================================================================================
"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import { listMyRFQIds, listPublicRFQs } from "../services/rfq-marketplace.service";
import type { PublicRFQMarketplaceState } from "../types/rfq-marketplace.types";
import { hasRFQMarketplaceAccess, hasRFQModeAccess } from "../utils/rfq-marketplace.utils";

export function usePublicRFQMarketplace(): PublicRFQMarketplaceState {
  const [state, setState] = useState<PublicRFQMarketplaceState>({
    rfqs: [], followedRfqIds: [], loading: true, error: "", loginRequired: false, accessDenied: false,
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const userResult = await axios.get("/auth/user/me");
        const user = userResult.data?.user ?? null;
        if (cancelled) return;
        if (!hasRFQMarketplaceAccess(user)) {
          setState({ rfqs: [], followedRfqIds: [], loading: false, error: "", loginRequired: false, accessDenied: true });
          return;
        }
        const modes = (["COMPANY", "TENANT"] as const).filter((mode) => hasRFQModeAccess(user, mode));
        const publicResult = await listPublicRFQs({ limit: "50" });
        const followed = await Promise.all(modes.map((mode) => listMyRFQIds(mode).catch(() => [])));
        if (!cancelled) setState({
          rfqs: publicResult.items ?? [], followedRfqIds: [...new Set(followed.flat())],
          loading: false, error: "", loginRequired: false, accessDenied: false,
        });
      } catch (reason: any) {
        if (cancelled) return;
        if (reason?.response?.status === 401) {
          setState((current) => ({ ...current, loading: false, loginRequired: true, accessDenied: false }));
          return;
        }
        if (reason?.response?.status === 403) {
          setState((current) => ({ ...current, loading: false, loginRequired: false, accessDenied: true }));
          return;
        }
        setState((current) => ({ ...current, loading: false, accessDenied: false, error: reason?.response?.data?.message ?? "RFQ marketplace gagal dimuat." }));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return state;
}
