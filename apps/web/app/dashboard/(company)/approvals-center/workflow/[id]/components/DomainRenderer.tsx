//==============================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\DomainRenderer.tsx
//==============================================================================

"use client";

import {
  AlertCircle,
} from "lucide-react";

import ManpowerDetail from "./domains/ManpowerDetail";
import JabatanDetail from "./domains/JabatanDetail";
import MutasiDetail from "./domains/MutasiDetail";
import AnggotaMutasiDetail from "./domains/AnggotaMutasiDetail";
import StrukturDetail from "./domains/StrukturDetail";
import EmployeeRequestDetail from "./domains/EmployeeRequestDetail";
import TeamAccessDetail from "./domains/TeamAccessDetail";
import FundRequestDetail from "./domains/FundRequestDetail";
import AssetMaintenanceDetail from "./domains/AssetMaintenanceDetail";

import { Approval } from "../../types/approval.types";

export default function DomainRenderer({
  approval,
}: {
  approval: Approval;
}) {
  switch (approval.entity_type) {
    // =========================================================
    // MANPOWER
    // =========================================================

    case "manpower":
    case "company_manpower":
      return (
        <ManpowerDetail
          entityId={approval.entity_id}
        />
      );

    // =========================================================
    // JABATAN
    // =========================================================

    case "jabatan":
      return (
        <JabatanDetail
          entityId={approval.entity_id}
          approval={approval}
        />
      );

    // =========================================================
    // COMPANY MUTASI
    // =========================================================

    case "company_mutasi":
      return (
        <MutasiDetail
          entityId={approval.entity_id}
        />
      );

    // =========================================================
    // ANGGOTA MUTASI
    // =========================================================

    case "anggota_mutasi":
      return (
        <AnggotaMutasiDetail
          entityId={approval.entity_id}
        />
      );

    // =========================================================
    // EMPLOYEE REQUEST
    // =========================================================

    case "employee_request":
      return (
        <EmployeeRequestDetail
          entityId={approval.entity_id}
          approval={approval}
        />
      );

    case "team_access":
      return <TeamAccessDetail approval={approval} />;

    case "fund_request":
      return <FundRequestDetail entityId={approval.entity_id} />;

    case "asset_maintenance":
      return <AssetMaintenanceDetail entityId={approval.entity_id} />;

    // =========================================================
    // STRUKTUR POSISI
    // =========================================================

    case "struktur_posisi":
      return (
        <StrukturDetail
          entityId={approval.entity_id}
        />
      );

    // =========================================================
    // DEFAULT
    // =========================================================

    default:
      return (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            text-[var(--fg)]
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <AlertCircle size={17} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Detail approval belum tersedia
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Detail untuk tipe approval ini belum
              didukung oleh sistem.
            </p>

            <div
              className="
                mt-2
                inline-flex
                rounded-lg
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-2.5
                py-1
                font-mono
                text-[10px]
                font-medium
                text-[var(--text-soft)]
              "
            >
              {approval.entity_type}
            </div>
          </div>
        </div>
      );
  }
}
