//===================================================
// apps/web/components/public/footer/PublicFooter.tsx
//===================================================


"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/api/auth";

type Company = {
  name?: string | null;
  logo_url?: string | null;
  tagline?: string | null;
  website?: string | null;
};

type Partner = {
  id: string | number;
  name: string;
  logo_url?: string | null;
  website?: string | null;
  sort_order?: number;
};

type PartnerApiResponse =
  | Partner[]
  | { data?: Partner[]; items?: Partner[] };

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");

const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return "";
  }
})();

function resolveImageUrl(url?: string | null): string {
  if (!url?.trim()) return "";

  const value = url.trim();

  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) {
    return value;
  }

  const path = value.replace(/^\/+/, "");

  return `${API_ORIGIN}/${path}`;
}

function extractList(response: PartnerApiResponse): Partner[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;

  return [];
}

function extractCompany(response: unknown): Company | null {
  if (!response || typeof response !== "object") return null;

  const result = response as Record<string, unknown>;

  if (result.data && typeof result.data === "object") {
    return result.data as Company;
  }

  return response as Company;
}

function PartnerLogo({ item }: { item: Partner }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = resolveImageUrl(item.logo_url);

  return (
    <div
      className="flex min-h-[80px] min-w-0 items-center justify-center px-2 py-0"
      title={item.name}
    >
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt={item.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="block h-auto max-h-16 w-auto max-w-[60px] object-contain"
        />
      ) : (
        <span className="text-center text-sm font-semibold text-[var(--text-soft)]">
          {item.name}
        </span>
      )}
    </div>
  );
}

function PartnerSection({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: Partner[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-1 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          {title}
        </p>

        <p className="mt-1 text-[10px] text-[var(--text-soft)]">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1">
        {items.map((item) => (
          <PartnerLogo key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

export default function PublicFooter() {
  const [company, setCompany] = useState<Company | null>(null);
  const [sponsors, setSponsors] = useState<Partner[]>([]);
  const [supporters, setSupporters] = useState<Partner[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadFooter() {
      let provinceId: string | null = null;

      // Profil pengguna opsional.
      // Pengunjung tanpa login tetap mendapatkan data nasional.
      try {
        const result = await getCurrentUser();
        const user = result?.user as
          | Record<string, unknown>
          | undefined;

        const rawProvinceId = user?.provinsi_id;

        if (
          typeof rawProvinceId === "string" ||
          typeof rawProvinceId === "number"
        ) {
          const normalized = String(rawProvinceId).trim();

          if (normalized) {
            provinceId = normalized;
          }
        }
      } catch {
        // Pengunjung tanpa sesi login tetap bisa melihat footer.
      }

      const provinceQuery = provinceId
        ? `?provinsi_id=${encodeURIComponent(provinceId)}`
        : "";

      try {
        const [companyResponse, sponsorResponse, supporterResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/system/company`, {
              cache: "no-store",
            }),
            fetch(
              `${API_BASE_URL}/public/system/sponsors${provinceQuery}`,
              { cache: "no-store" },
            ),
            fetch(
              `${API_BASE_URL}/public/system/supporters${provinceQuery}`,
              { cache: "no-store" },
            ),
          ]);

        const [companyData, sponsorData, supporterData] =
          await Promise.all([
            companyResponse.ok ? companyResponse.json() : null,
            sponsorResponse.ok ? sponsorResponse.json() : [],
            supporterResponse.ok ? supporterResponse.json() : [],
          ]);

        if (cancelled) return;

        setCompany(extractCompany(companyData));

        setSponsors(
          extractList(sponsorData as PartnerApiResponse).filter(
            (item) => item && item.id != null && item.name,
          ),
        );

        setSupporters(
          extractList(supporterData as PartnerApiResponse).filter(
            (item) => item && item.id != null && item.name,
          ),
        );
      } catch (error) {
        console.error("Gagal memuat data footer:", error);
      }
    }

    void loadFooter();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <footer className="border-t border-[var(--border-soft)] bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-14">
        {/* Identitas perusahaan */}
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          {company?.logo_url && (
            <img
              src={resolveImageUrl(company.logo_url)}
              alt={company.name || "Logo perusahaan"}
              loading="lazy"
              className="mb-3 max-h-10 max-w-[120px] object-contain"
            />
          )}

          <h2 className="text-lg font-bold tracking-tight sm:text-xl">
            {company?.name || "PT. Aruna Nokenix Global"}
          </h2>

          {company?.tagline && (
            <p className="mt-2 text-[10px] font-medium text-[var(--text-soft)]">
              {company.tagline}
            </p>
          )}
        </div>

        {/* Supporter */}
        <PartnerSection
          title="Supporter"
          description="Bersama para mitra, membangun peluang dan kolaborasi."
          items={supporters}
        />

        {/* Sponsor */}
        <PartnerSection
          title="Sponsor"
          description="Terima kasih kepada sponsor yang mendukung ekosistem usaha."
          items={sponsors}
        />

        {/* Footer bawah */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-soft)] pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[var(--text-soft)]">
            © {new Date().getFullYear()}{" "}
            {company?.name || "PT. Aruna Nokenix Global"}. Hak cipta dilindungi.
          </p>

          <div className="flex items-center gap-2 text-xs text-[var(--text-soft)]">
            <span className="h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
            <span>Aruna Digital Business Ecosystem</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
