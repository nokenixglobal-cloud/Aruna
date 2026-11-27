//=============================================================
// apps/web/components/company/koperasi/AnggotaIdentityCard.tsx
//=============================================================

"use client";

import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  IdCard,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import clsx from "clsx";

type Props = {
  nama: string;
  kode: string;
  nik?: string;
  email?: string;
  noHp?: string;
  alamat?: string;
  foto?: string | null;
};

export default function AnggotaIdentityCard({
  nama,
  kode,
  nik,
  email,
  noHp,
  alamat,
  foto,
}: Props) {
  const initial =
    nama?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      className={clsx(
        "group relative mt-4 overflow-hidden rounded-3xl",
        "border border-[var(--border-soft)]",
        "bg-[var(--card)]",
        "text-[var(--fg)]",
        "shadow-sm",
        "transition-all duration-300",
        "hover:shadow-lg",
      )}
    >

      {/* =================================================
          ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-px
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              var(--brand-primary),
              transparent
            )
          `,
        }}
      />

      {/* Ambient glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-20
          -top-20
          h-40
          w-40
          rounded-full
          opacity-[0.06]
          blur-3xl
        "
        style={{
          background:
            "var(--brand-primary)",
        }}
      />


      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          gap-4
          border-b
          border-[var(--border-soft)]
          p-5
        "
      >

        {/* PHOTO */}

        {foto ? (

          <div
            className="
              relative
              h-16
              w-16
              shrink-0
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
            "
          >
            <Image
              src={foto}
              alt={nama}
              width={64}
              height={64}
              className="
                h-full
                w-full
                object-cover
              "
            />
          </div>

        ) : (

          <div
            className="
              flex
              h-16
              w-16
              shrink-0
              items-center
              justify-center
              rounded-2xl
              text-xl
              font-bold
              text-white
              shadow-md
            "
            style={{
              background: `
                linear-gradient(
                  135deg,
                  var(--brand-primary),
                  var(--secondary)
                )
              `,
            }}
          >
            {initial}
          </div>

        )}


        {/* IDENTITY */}

        <div className="min-w-0">

          <div
            className="
              flex
              items-center
              gap-2
            "
          >

            <h3
              className="
                truncate
                text-lg
                font-semibold
                tracking-tight
              "
            >
              {nama}
            </h3>

            <ShieldCheck
              size={15}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

          </div>

          <div
            className="
              mt-1
              flex
              items-center
              gap-1.5
              text-xs
              text-[var(--text-soft)]
            "
          >

            <UserRound size={12} />

            <span>
              {kode}
            </span>

          </div>

        </div>

      </div>


      {/* =================================================
          BODY
      ================================================= */}

      <div
        className="
          relative
          grid
          gap-4
          p-5
          text-sm
          md:grid-cols-2
        "
      >

        {/* =================================================
            LEFT
        ================================================= */}

        <div className="space-y-3">

          {nik && (
            <IdentityItem
              icon={IdCard}
              label="NIK"
              value={nik}
            />
          )}

          {email && (
            <IdentityItem
              icon={Mail}
              label="Email"
              value={email}
            />
          )}

        </div>


        {/* =================================================
            RIGHT
        ================================================= */}

        <div className="space-y-3">

          {noHp && (
            <IdentityItem
              icon={Phone}
              label="No. HP"
              value={noHp}
            />
          )}

          {alamat && (
            <IdentityItem
              icon={MapPin}
              label="Alamat"
              value={alamat}
              multiline
            />
          )}

        </div>

      </div>

    </div>
  );
}


/* =====================================================
   IDENTITY ITEM
===================================================== */

type IdentityItemProps = {
  icon: React.ElementType;
  label: string;
  value: string;
  multiline?: boolean;
};

function IdentityItem({
  icon: Icon,
  label,
  value,
  multiline = false,
}: IdentityItemProps) {

  return (
    <div
      className="
        group/item
        flex
        items-start
        gap-3
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        py-3
        transition-all
        duration-200
        hover:border-[var(--brand-primary)]
        hover:bg-[var(--brand-primary-soft)]
      "
    >

      {/* ICON */}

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
        <Icon size={15} />
      </div>


      {/* CONTENT */}

      <div className="min-w-0">

        <div
          className="
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.14em]
            text-[var(--text-soft)]
          "
        >
          {label}
        </div>

        <div
          className={clsx(
            "mt-1 font-medium text-[var(--fg)]",
            multiline
              ? "leading-5"
              : "break-all",
          )}
        >
          {value}
        </div>

      </div>

    </div>
  );
}