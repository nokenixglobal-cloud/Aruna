//======================================================
// apps/web/components/ui/admin/types.ts
//======================================================

import type {
  LucideIcon,
} from "lucide-react";

import type {
  ReactNode,
} from "react";

export type AdminStatColor =
  | "primary"
  | "blue"
  | "emerald"
  | "orange"
  | "purple"
  | "rose"
  | "cyan"
  | "amber";

export interface AdminStat {

  label: string;

  value: string | number;

  icon: LucideIcon;

  color?: AdminStatColor;

}

export interface AdminStatCardProps
  extends AdminStat {}

export interface AdminPageHeaderProps {

  title: string;

  subtitle?: string;

  icon: LucideIcon;

  actions?: ReactNode;

  stats?: AdminStat[];

  className?: string;

}