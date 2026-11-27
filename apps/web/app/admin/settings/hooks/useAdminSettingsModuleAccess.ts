"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AdminSettingsAccessState } from "../types/admin-settings.types";
import { getAuthorizedAdminMenuTree } from "../services/admin-settings-menu.service";
import { hasAdminMenuRoute, normalizeAdminRoute } from "../utils/admin-settings-menu.utils";

export function useAdminSettingsModuleAccess(): AdminSettingsAccessState {
  const pathname = usePathname();
  const [access, setAccess] = useState<AdminSettingsAccessState>("checking");

  useEffect(() => {
    let active = true;
    setAccess("checking");
    getAuthorizedAdminMenuTree()
      .then((menus) => {
        const normalizedPath = normalizeAdminRoute(pathname);
        const hasAccess = hasAdminMenuRoute(menus, normalizedPath)
          || (normalizedPath === "/admin/settings/notifikasi" && hasAdminMenuRoute(menus, "/admin/settings/notifikasi-admin"))
          || (normalizedPath === "/admin/settings/notifikasi-admin" && hasAdminMenuRoute(menus, "/admin/settings/notifikasi"));
        if (active) setAccess(hasAccess ? "allowed" : "denied");
      })
      .catch(() => { if (active) setAccess("error"); });
    return () => { active = false; };
  }, [pathname]);

  return access;
}
