//====================================================================================
//apps\web\shared\base-features\rfq-center\rfq-marketplace\hooks\usePublicRFQDetail.ts
//====================================================================================
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "@/lib/axios";
import { followRFQ, getMyRFQFollow, getPublicRFQ, unfollowRFQ } from "../services/rfq-marketplace.service";
import type { PublicRFQRecord, PublicRFQUser } from "../types/rfq-marketplace.types";
import { hasRFQMarketplaceAccess, hasRFQModeAccess } from "../utils/rfq-marketplace.utils";

export function usePublicRFQDetail(id: string) {
  const [rfq, setRfq] = useState<PublicRFQRecord | null>(null);
  const [bidderUser, setBidderUser] = useState<PublicRFQUser | null>(null);
  const [followedModes, setFollowedModes] = useState<Record<string, boolean>>({});
  const [followBusy, setFollowBusy] = useState("");
  const [followError, setFollowError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setFollowedModes({});
    setFollowError("");
    setError("");
    setAccessDenied(false);
    void (async () => {
      try {
        const userResult = await axios.get("/auth/user/me");
        const user = userResult.data?.user ?? null;
        if (cancelled) return;
        setBidderUser(user);
        if (!hasRFQMarketplaceAccess(user)) {
          setAccessDenied(true);
          return;
        }
        const data = await getPublicRFQ(id);
        if (!cancelled) setRfq(data);
      } catch (reason: any) {
        if (!cancelled) {
          if (reason?.response?.status === 403) setAccessDenied(true);
          else setError(reason?.response?.data?.message ?? "RFQ tidak tersedia atau masa penawarannya sudah berakhir.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!id || !bidderUser) return;
    const modes: Array<"COMPANY" | "TENANT"> = [];
    if (hasRFQModeAccess(bidderUser, "COMPANY")) modes.push("COMPANY");
    if (hasRFQModeAccess(bidderUser, "TENANT")) modes.push("TENANT");
    if (!modes.length) return;
    let cancelled = false;
    Promise.all(modes.map(async (mode) => [mode, await getMyRFQFollow(id, mode).catch(() => ({ followed: false }))] as const))
      .then((results) => { if (!cancelled) setFollowedModes(Object.fromEntries(results.map(([mode, result]) => [mode, result.followed]))); });
    return () => { cancelled = true; };
  }, [id, bidderUser]);

  const toggleFollow = useCallback(async (mode: "COMPANY" | "TENANT") => {
    setFollowBusy(mode);
    setFollowError("");
    try {
      const result = followedModes[mode] ? await unfollowRFQ(id, mode) : await followRFQ(id, mode);
      setFollowedModes((current) => ({ ...current, [mode]: result.followed }));
    } catch (reason: any) {
      setFollowError(reason?.response?.data?.message ?? "Status ikuti RFQ gagal diperbarui.");
    } finally {
      setFollowBusy("");
    }
  }, [followedModes, id]);

  return { rfq, bidderUser, followedModes, followBusy, followError, loading, error, accessDenied, toggleFollow };
}
