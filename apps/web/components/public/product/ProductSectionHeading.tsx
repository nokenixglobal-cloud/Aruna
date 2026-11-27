import { Flame, PackageSearch, Sparkles, TrendingUp } from "lucide-react";

type ProductSectionKind = "popular" | "best" | "newest" | "all";

type Props = {
  title: string;
  subtitle: string;
  kind: ProductSectionKind;
};

const sectionIcons = {
  popular: Sparkles,
  best: Flame,
  newest: TrendingUp,
  all: PackageSearch,
} satisfies Record<ProductSectionKind, typeof Sparkles>;

export default function ProductSectionHeading({ title, subtitle, kind }: Props) {
  const Icon = sectionIcons[kind];

  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <h2 className="text-base font-extrabold tracking-tight text-[var(--fg)] sm:text-lg">{title}</h2>
        <p className="text-xs text-[var(--text-soft)] sm:text-sm">{subtitle}</p>
      </div>
    </div>
  );
}
