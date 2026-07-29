//======================================================================
// D:\aruna\apps\web\components\company\koperasi\AnggotaIdentityCard.tsx
//======================================================================

"use client";

import Image from "next/image";
import { Mail, Phone, MapPin, IdCard } from "lucide-react";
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
  const initial = nama?.charAt(0)?.toUpperCase() || "?";

  return (
    <div
      className={clsx(
        "mt-4 rounded-2xl border",
        "bg-white/80 dark:bg-neutral-900/80",
        "border-neutral-200 dark:border-neutral-800",
        "shadow-sm"
      )}
    >
      {/* HEADER */}
      <div className="flex items-center gap-4 p-5 border-b border-neutral-200 dark:border-neutral-800">
        {foto ? (
          <Image
            src={foto}
            alt={nama}
            width={64}
            height={64}
            className="rounded-xl object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center text-xl font-semibold text-primary">
            {initial}
          </div>
        )}

        <div>
          <div className="text-lg font-semibold">{nama}</div>
          <div className="text-sm text-muted-foreground">{kode}</div>
        </div>
      </div>

      {/* BODY */}
      <div className="grid md:grid-cols-2 gap-4 p-5 text-sm">
        <div className="space-y-3">
          {nik && (
            <div className="flex items-start gap-2">
              <IdCard className="w-4 h-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">NIK</div>
                <div className="font-medium">{nik}</div>
              </div>
            </div>
          )}

          {email && (
            <div className="flex items-start gap-2">
              <Mail className="w-4 h-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Email</div>
                <div className="font-medium">{email}</div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {noHp && (
            <div className="flex items-start gap-2">
              <Phone className="w-4 h-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">No. HP</div>
                <div className="font-medium">{noHp}</div>
              </div>
            </div>
          )}

          {alamat && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
              <div>
                <div className="text-muted-foreground">Alamat</div>
                <div className="font-medium leading-snug">{alamat}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
