//====================================================================
// apps\web\app\dashboard\(company)\company-profile\unit-usaha\page.tsx
//====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import TextInput from "@/components/ui/forms/TextInput";
import SmartImage from "@/components/ui/common/SmartImage";
import StatusPill from "@/components/ui/common/StatusPill";
import { fetchCompanyUnits } from "../services/companyUnit.service";

import {
  Layers3,
  Search,
  Building2,
  CheckCircle2,
  AlertTriangle,
  BriefcaseBusiness,
  LocateFixed,
  MapPin,
  Map,
  Phone,
  Mail,
  Globe2,
  Clock3,
  WalletCards,
  CreditCard,
  ChevronRight,
  Sparkles,
  Landmark,
  Store,
  Instagram,
  Facebook,
  Music2,
  Tag,
} from "lucide-react";

export default function UnitUsahaListPage() {
  const router = useRouter();

  const [units, setUnits] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const isComplete = (u: any) => {
    return !!(
      u.unit_name &&
      u.unit_address &&
      u.tagline &&
      u.unit_logo &&
      u.jam_buka &&
      u.jam_tutup &&
      u.provinsi_id &&
      u.kabupaten_id &&
      u.kecamatan_id &&
      u.desa_id
    );
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchCompanyUnits();

      const mapped = data.map((u: any) => ({
        ...u,
        logo_url: u.unit_logo || "",
      }));

      setUnits(mapped);
      setFiltered(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      setFiltered(units);
      return;
    }

    const f = units.filter((u) =>
      [
        u.unit_name,
        u.tagline,
        u.email,
        u.telepon,
        u.unit_address,
        u.provinsi_name,
        u.kabupaten_name,
        u.kecamatan_name,
        u.desa_name,
        u.bidang_usaha?.[0]?.sector_name,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(keyword)
        )
    );

    setFiltered(f);
  }, [search, units]);

  /* ============================================================
     SUMMARY
  ============================================================ */

  const summary = useMemo(() => {
    const total = units.length;

    const active = units.filter(
      (u) => u.is_active
    ).length;

    const complete = units.filter(
      (u) => isComplete(u)
    ).length;

    const incomplete = total - complete;

    return {
      total,
      active,
      complete,
      incomplete,
    };
  }, [units]);

  /* ============================================================
     FIELD
  ============================================================ */

  const Field = ({
    label,
    value,
    bold = false,
    icon,
  }: {
    label: string;
    value?: string | null;
    bold?: boolean;
    icon?: React.ReactNode;
  }) => {
    const empty = !value || value === "";

    return (
      <div
        className="
          group
          flex
          gap-3
          rounded-xl
          px-2
          py-2
          transition
          hover:bg-[var(--surface-soft)]
        "
      >
        <div
          className="
            flex
            h-7
            w-7
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-[var(--brand-primary-soft)]
            text-[var(--brand-primary)]
          "
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.12em]
              text-[var(--text-muted)]
            "
          >
            {label}
          </div>

          <div
            className={`
              mt-0.5
              break-words
              text-xs
              leading-5
              ${
                empty
                  ? "italic text-[var(--warning)]"
                  : bold
                    ? "font-semibold text-[var(--fg)]"
                    : "text-[var(--text-soft)]"
              }
            `}
          >
            {empty ? "- Belum diisi" : value}
          </div>
        </div>
      </div>
    );
  };

  /* ============================================================
     INFO PANEL
  ============================================================ */

  const InfoPanel = ({
    icon,
    title,
    subtitle,
    children,
    className = "",
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    className?: string;
  }) => {
    return (
      <div
        className={`
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          transition
          duration-200
          hover:border-[var(--brand-primary)]
          ${className}
        `}
      >
        <div
          className="
            mb-3
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            {icon}
          </div>

          <div className="min-w-0">
            <h3
              className="
                text-xs
                font-bold
                text-[var(--fg)]
              "
            >
              {title}
            </h3>

            {subtitle && (
              <p
                className="
                  mt-0.5
                  text-[9px]
                  text-[var(--text-muted)]
                "
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {children}
      </div>
    );
  };

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >

        {/* ======================================================
            HEADER
        ====================================================== */}

        <PageHeader
        className="mt-6"
        />

        {/* ======================================================
            COMMAND BAR
        ====================================================== */}

        <div
          className="
            flex
            flex-col
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-3
            shadow-sm
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div className="w-full sm:max-w-md">
            <TextInput
              placeholder="Cari nama, bidang, lokasi, email..."
              value={search}
              onChange={(v: any) => setSearch(v)}
              icon={<Search size={16} />}
            />
          </div>

        </div>

        {/* ======================================================
            RESULT META
        ====================================================== */}

        {!loading && (
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div>
              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Daftar Unit Usaha
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Menampilkan {filtered.length} dari{" "}
                {units.length} unit
              </p>
            </div>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="
                  text-[10px]
                  font-semibold
                  text-[var(--brand-primary)]
                  transition
                  hover:opacity-70
                "
              >
                Reset pencarian
              </button>
            )}
          </div>
        )}

        {/* ======================================================
            LOADING
        ====================================================== */}

        {loading ? (
          <div
            className="
              grid
              gap-5
              lg:grid-cols-2
            "
          >
            {[1, 2].map((item) => (
              <GlassCard
                key={item}
                className="overflow-hidden p-5"
              >
                <div className="animate-pulse space-y-5">
                  <div className="flex gap-4">
                    <div
                      className="
                        h-16
                        w-16
                        rounded-2xl
                        bg-[var(--surface-soft)]
                      "
                    />

                    <div className="flex-1 space-y-2">
                      <div
                        className="
                          h-4
                          w-2/3
                          rounded
                          bg-[var(--surface-soft)]
                        "
                      />

                      <div
                        className="
                          h-3
                          w-1/3
                          rounded
                          bg-[var(--surface-soft)]
                        "
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2, 3, 4].map((box) => (
                      <div
                        key={box}
                        className="
                          h-20
                          rounded-2xl
                          bg-[var(--surface-soft)]
                        "
                      />
                    ))}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          /* ====================================================
             EMPTY
          ==================================================== */

          <GlassCard
            className="
              flex
              flex-col
              items-center
              justify-center
              px-6
              py-16
              text-center
            "
          >
            <div
              className="
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-3xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Building2 size={27} />
            </div>

            <h3
              className="
                mt-5
                text-base
                font-bold
                text-[var(--fg)]
              "
            >
              {search
                ? "Unit tidak ditemukan"
                : "Belum ada unit usaha"}
            </h3>

            <p
              className="
                mt-1
                max-w-md
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {search
                ? "Coba gunakan kata kunci lain untuk menemukan unit usaha."
                : "Company Unit dibuat saat proses pendaftaran dan onboarding. Jika data seharusnya sudah tersedia, hubungi administrator perusahaan."}
            </p>
          </GlassCard>
        ) : (
          /* ====================================================
             LIST
          ==================================================== */

          <div
            className="
              grid
              gap-5
              lg:grid-cols-2
            "
          >
            {filtered.map((u: any, index: number) => {
              const complete = isComplete(u);

              const wilayah = [
                u.desa_name,
                u.kecamatan_name,
                u.kabupaten_name,
                u.provinsi_name,
              ]
                .filter(Boolean)
                .join(", ");

              const latitude = Number(u.shipping_latitude);
              const longitude = Number(u.shipping_longitude);
              const hasCoordinates =
                u.shipping_latitude !== null &&
                u.shipping_latitude !== undefined &&
                String(u.shipping_latitude).trim() !== "" &&
                u.shipping_longitude !== null &&
                u.shipping_longitude !== undefined &&
                String(u.shipping_longitude).trim() !== "" &&
                Number.isFinite(latitude) &&
                Number.isFinite(longitude) &&
                latitude >= -90 && latitude <= 90 &&
                longitude >= -180 && longitude <= 180;
              const mapHref = hasCoordinates
                ? `https://www.google.com/maps?q=${latitude},${longitude}`
                : "";

              const bidang =
                u.bidang_usaha?.[0]?.sector_name;

              return (
                <GlassCard
                  key={`${u.unit_uuid}-${index}`}
                  className="
                    group
                    relative
                    overflow-hidden
                    rounded-3xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    p-0
                    shadow-[0_12px_36px_rgba(15,23,42,0.06)]
                    transition-all duration-300
                    hover:-translate-y-1 hover:border-[var(--brand-primary)]/40
                    hover:shadow-[0_22px_55px_rgba(15,23,42,0.12)]
                  "
                >
                  {/* =================================================
                      TOP ACCENT
                  ================================================= */}

                  <div
                    className="
                      absolute
                      inset-x-0
                      top-0
                      h-1.5
                    "
                    style={{
                      background: complete
                        ? "var(--success)"
                        : "var(--warning)",
                    }}
                  />

                  <div className="p-5">
                    {/* =================================================
                        IDENTITY HERO
                    ================================================= */}

                    <div
                      className="
                        flex
                        items-start
                        gap-4
                        rounded-2xl
                        border border-[var(--border-soft)]
                        bg-gradient-to-br from-[var(--brand-primary-soft)]/70 via-[var(--surface-soft)] to-[var(--surface)]
                        p-4
                      "
                    >
                      <div
                        className="
                          relative
                          h-[76px]
                          w-[76px]
                          shrink-0
                          overflow-hidden
                          rounded-3xl
                          border-2
                          border-[var(--surface)]
                          bg-[var(--surface-soft)]
                          shadow-lg
                          ring-4 ring-[var(--brand-primary-soft)]/60
                        "
                      >
                        <SmartImage
                          src={
                            u.logo_url ||
                            "/placeholder.png"
                          }
                          alt={
                            u.unit_name ||
                            "Unit usaha"
                          }
                          className="
                            h-full
                            w-full
                            object-cover
                          "
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div
                          className="
                            flex
                            flex-wrap
                            items-start
                            justify-between
                            gap-2
                          "
                        >
                          <div className="min-w-0">
                            <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--brand-primary)]">Company Unit</p>
                            <button
                              type="button"
                              onClick={() => router.push(`/dashboard/company-profile/unit-usaha/detail/${u.unit_uuid}`)}
                              className="inline-flex max-w-full items-center gap-1 text-left text-base font-bold text-[var(--fg)] transition-colors hover:text-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                              aria-label={`Lihat detail ${u.unit_name || "unit usaha"}`}
                            >
                              <span className="truncate">{u.unit_name || "Tanpa Nama Unit"}</span>
                              <ChevronRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </button>

                            <p
                              className="
                                mt-0.5
                                line-clamp-1
                                text-[10px]
                                text-[var(--text-soft)]
                              "
                            >
                              {u.tagline ||
                                "Belum ada tagline"}
                            </p>
                          </div>

                        </div>

                        <div
                          className="
                            mt-3
                            flex
                            flex-wrap
                            gap-2
                          "
                        >
                          <StatusPill
                            status={
                              u.is_active
                                ? "active"
                                : "inactive"
                            }
                            label={
                              u.is_active
                                ? "Aktif"
                                : "Nonaktif"
                            }
                          />

                          <StatusPill
                            status={
                              complete
                                ? "success"
                                : "warning"
                            }
                            label={
                              complete
                                ? "Profil Lengkap"
                                : "Perlu Dilengkapi"
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* =================================================
                        COMPLETENESS
                    ================================================= */}

                    <div
                      className="
                        mt-5
                        rounded-2xl
                        border
                        border-[var(--border-soft)]
                        bg-gradient-to-r from-[var(--surface-soft)] to-[var(--surface)]
                        p-4
                        shadow-inner shadow-slate-900/[0.025]
                      "
                    >
                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-3
                        "
                      >
                        <div
                          className="
                            flex
                            items-center
                            gap-2
                          "
                        >
                          {complete ? (
                            <CheckCircle2
                              size={15}
                              className="text-[var(--success)]"
                            />
                          ) : (
                            <AlertTriangle
                              size={15}
                              className="text-[var(--warning)]"
                            />
                          )}

                          <span
                            className="
                              text-[10px]
                              font-semibold
                              text-[var(--fg)]
                            "
                          >
                            Kesiapan Profil
                          </span>
                        </div>

                        <span
                          className={`
                            text-[10px]
                            font-bold
                            ${
                              complete
                                ? "text-[var(--success)]"
                                : "text-[var(--warning)]"
                            }
                          `}
                        >
                          {complete
                            ? "100%"
                            : "Perlu update"}
                        </span>
                      </div>

                      <div
                        className="
                          mt-2
                          h-1.5
                          overflow-hidden
                          rounded-full
                          bg-[var(--border-soft)]
                        "
                      >
                        <div
                          className="
                            h-full
                            rounded-full
                            transition-all
                          "
                          style={{
                            width: complete
                              ? "100%"
                              : "45%",
                            background: complete
                              ? "var(--success)"
                              : "var(--warning)",
                          }}
                        />
                      </div>
                    </div>

                    {/* =================================================
                        INFORMATION GRID
                    ================================================= */}

                    <div
                      className="
                        mt-5
                        grid
                        gap-3
                        sm:grid-cols-2
                      "
                    >
                      {/* IDENTITAS */}

                      <InfoPanel
                        icon={<Store size={15} />}
                        title="Identitas"
                        subtitle="Informasi dasar unit"
                      >
                        <div className="space-y-0.5">
                          <Field
                            label="Nama Unit"
                            value={u.unit_name}
                            bold
                            icon={<Building2 size={12} />}
                          />

                          <Field
                            label="Tagline"
                            value={u.tagline}
                            icon={<Tag size={12} />}
                          />

                          <Field
                            label="Bidang"
                            value={bidang}
                            icon={<BriefcaseBusiness size={12} />}
                          />
                        </div>
                      </InfoPanel>

                      {/* KONTAK */}

                      <InfoPanel
                        icon={<Phone size={15} />}
                        title="Kontak"
                        subtitle="Saluran komunikasi"
                      >
                        <div className="space-y-0.5">
                          <Field
                            label="No. HP"
                            value={u.telepon}
                            icon={
                              <Phone size={12} />
                            }
                          />

                          <Field
                            label="Email"
                            value={u.email}
                            icon={
                              <Mail size={12} />
                            }
                          />

                          <Field
                            label="Instagram"
                            value={u.instagram}
                            icon={
                              <Instagram size={12} />
                            }
                          />

                          <Field
                            label="Facebook"
                            value={u.facebook}
                            icon={
                              <Facebook size={12} />
                            }
                          />

                          <Field
                            label="TikTok"
                            value={u.tiktok}
                            icon={
                              <Music2 size={12} />
                            }
                          />
                        </div>
                      </InfoPanel>

                      {/* LOKASI */}

                      <InfoPanel
                        icon={<MapPin size={15} />}
                        title="Lokasi"
                        subtitle="Alamat dan wilayah operasional"
                      >
                        <div className="space-y-0.5">
                          <Field
                            label="Alamat"
                            value={u.unit_address}
                            icon={<MapPin size={12} />}
                          />

                          <Field
                            label="Wilayah"
                            value={wilayah}
                            icon={<Map size={12} />}
                          />

                          <Field
                            label="Kode pos pickup"
                            value={u.shipping_postal_code}
                            icon={<MapPin size={12} />}
                          />

                          <Field
                            label="Titik pickup"
                            value={hasCoordinates ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : null}
                            icon={<LocateFixed size={12} />}
                          />

                          {mapHref && (
                            <a
                              href={mapHref}
                              target="_blank"
                              rel="noreferrer"
                              className="ml-12 mt-1 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary-soft)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                            >
                              <MapPin size={12} />
                              Lihat titik di Google Maps
                            </a>
                          )}
                        </div>
                      </InfoPanel>

                      {/* OPERASIONAL */}

                      <InfoPanel
                        icon={<Clock3 size={15} />}
                        title="Operasional"
                        subtitle="Jam layanan unit"
                      >
                        <Field
                          label="Jam Operasional"
                          value={
                            u.jam_buka ||
                            u.jam_tutup
                              ? `${u.jam_buka || "--"} - ${
                                  u.jam_tutup || "--"
                                }`
                              : null
                          }
                          bold
                          icon={
                            <Clock3 size={12} />
                          }
                        />
                      </InfoPanel>

                      {/* KEUANGAN */}

                      <InfoPanel
                        icon={
                          <Landmark size={15} />
                        }
                        title="Keuangan"
                        subtitle="Rekening unit usaha"
                        className="sm:col-span-2"
                      >
                        <div className="space-y-2">
                          {u.bank_accounts?.length ? (
                            u.bank_accounts.map(
                              (
                                item: any,
                                idx: number
                              ) => (
                                <div
                                  key={idx}
                                  className="
                                    rounded-xl
                                    border
                                    border-[var(--border-soft)]
                                    bg-[var(--surface)]
                                    p-3
                                  "
                                >
                                  <div
                                    className="
                                      flex
                                      items-center
                                      justify-between
                                      gap-3
                                    "
                                  >
                                    <div className="min-w-0">
                                      <p
                                        className="
                                          truncate
                                          text-xs
                                          font-semibold
                                          text-[var(--fg)]
                                        "
                                      >
                                        {item.accountName ||
                                          "Rekening"}
                                      </p>

                                      <p
                                        className="
                                          mt-1
                                          text-[9px]
                                          text-[var(--text-soft)]
                                        "
                                      >
                                        {item.accountCode ||
                                          "-"}{" "}
                                        •{" "}
                                        {item.accountHolderName ||
                                          "-"}
                                      </p>
                                    </div>

                                    <WalletCards
                                      size={16}
                                      className="
                                        shrink-0
                                        text-[var(--brand-primary)]
                                      "
                                    />
                                  </div>
                                </div>
                              )
                            )
                          ) : (
                            <div
                              className="
                                rounded-xl
                                border
                                border-dashed
                                border-[var(--warning)]/30
                                bg-[var(--warning)]/5
                                px-3
                                py-3
                                text-[10px]
                                italic
                                text-[var(--warning)]
                              "
                            >
                              Belum ada rekening
                              yang dikonfigurasi.
                            </div>
                          )}
                        </div>
                      </InfoPanel>

                      {/* PAYMENT */}

                      <InfoPanel
                        icon={
                          <CreditCard size={15} />
                        }
                        title="Metode Pembayaran"
                        subtitle="Channel pembayaran"
                        className="sm:col-span-2"
                      >
                        <div
                          className="
                            grid
                            gap-2
                            sm:grid-cols-2
                          "
                        >
                          {u.payment_methods?.length ? (
                            u.payment_methods.map(
                              (
                                item: any,
                                idx: number
                              ) => (
                                <div
                                  key={idx}
                                  className="
                                    flex
                                    items-center
                                    gap-2
                                    rounded-xl
                                    border
                                    border-[var(--border-soft)]
                                    bg-[var(--surface)]
                                    px-3
                                    py-2.5
                                  "
                                >
                                  <div
                                    className="
                                      flex
                                      h-7
                                      w-7
                                      shrink-0
                                      items-center
                                      justify-center
                                      rounded-lg
                                      bg-[var(--brand-primary-soft)]
                                      text-[var(--brand-primary)]
                                    "
                                  >
                                    <CreditCard
                                      size={13}
                                    />
                                  </div>

                                  <span
                                    className="
                                      text-xs
                                      font-medium
                                      text-[var(--fg)]
                                    "
                                  >
                                    {item.name}
                                  </span>
                                </div>
                              )
                            )
                          ) : (
                            <div
                              className="
                                sm:col-span-2
                                rounded-xl
                                border
                                border-dashed
                                border-[var(--warning)]/30
                                bg-[var(--warning)]/5
                                px-3
                                py-3
                                text-[10px]
                                italic
                                text-[var(--warning)]
                              "
                            >
                              Belum ada metode
                              pembayaran.
                            </div>
                          )}
                        </div>
                      </InfoPanel>
                    </div>

                    {/* =================================================
                        FOOTER ACTION
                    ================================================= */}

                    <div
                      className="
                        mt-5
                        flex
                        items-center
                        justify-between
                        gap-3
                        border-t
                        border-[var(--border-soft)]
                        pt-4
                      "
                    >
                      <div
                        className="
                          flex
                          min-w-0
                          items-center
                          gap-2
                        "
                      >
                        <Globe2
                          size={13}
                          className="
                            shrink-0
                            text-[var(--text-muted)]
                          "
                        />

                        <span
                          className="
                            truncate
                            text-[9px]
                            text-[var(--text-soft)]
                          "
                        >
                          {u.unit_uuid ||
                            "Unit Business Profile"}
                        </span>
                      </div>

                      <span className="shrink-0 text-[9px] font-medium text-[var(--text-soft)]">Klik nama unit untuk melihat detail</span>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}

        {/* ======================================================
            FOOTER INSIGHT
        ====================================================== */}

        {!loading && units.length > 0 && (
          <div
            className="
              flex
              flex-col
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
          bg-gradient-to-br from-[var(--surface)] to-[var(--surface-soft)]
              px-4
              py-3
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <CheckCircle2
                size={15}
                className="text-[var(--success)]"
              />

              <span
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                {summary.complete} unit memiliki
                profil lengkap dari {summary.total}{" "}
                unit.
              </span>
            </div>

            {summary.incomplete > 0 && (
              <div
                className="
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  font-semibold
                  text-[var(--warning)]
                "
              >
                <AlertTriangle size={13} />

                {summary.incomplete} unit perlu
                dilengkapi
              </div>
            )}
          </div>
        )}
    </div>
  );
}
