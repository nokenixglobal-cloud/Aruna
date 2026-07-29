//==============================================================================
// D:\aruna\apps\web\app\dashboard\approval-center\components\DomainRenderer.tsx
//==============================================================================

"use client";

import ManpowerDetail from "./domains/ManpowerDetail";
import JabatanDetail from "./domains/JabatanDetail";
import MutasiDetail from "./domains/MutasiDetail";
import AnggotaMutasiDetail from "./domains/AnggotaMutasiDetail";
import StrukturDetail from "./domains/StrukturDetail"; 
import EmployeeRequestDetail from "./domains/EmployeeRequestDetail";

import { Approval } from "../../types/approval.types";

export default function DomainRenderer({
  approval,
}: {
  approval: Approval;
}) {
  switch (approval.entity_type) {
    // ===== MANPOWER =====
    case "manpower":
    case "company_manpower": // fallback kalau ada data lama
      return (
        <ManpowerDetail entityId={approval.entity_id} />
      );

    // ===== JABATAN =====
    case "jabatan":
      return (
        <JabatanDetail
          entityId={approval.entity_id}
          approval={approval}
        />
      );

    // ===== COMPANY MUTASI =====
    case "company_mutasi":
      return (
        <MutasiDetail entityId={approval.entity_id} />
      );


    // ===== ANGGOTA MUTASI =====
    case "anggota_mutasi":
      return (
        <AnggotaMutasiDetail entityId={approval.entity_id} />
      );

    // ===== EMPLOYEE REQUEST =====
    case "employee_request":
      return (
        <EmployeeRequestDetail
          entityId={approval.entity_id}
          approval={approval}
        />
      );

    // ===== STRUKTUR POSISI =====
    case "struktur_posisi":
      return (
        <StrukturDetail entityId={approval.entity_id} />
      );

    // ===== DEFAULT =====
    default:
      return (
        <div className="text-muted-foreground p-4">
          Detail untuk tipe approval ini belum didukung.
        </div>
      );
  }
}