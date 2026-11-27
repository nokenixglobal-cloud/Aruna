// ==========================================================
// apps/web/app/admin/konfigurasi/approval-config/page.tsx
// ==========================================================

"use client";

import {
  useEffect,
  useMemo,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  FolderTree,
  ShieldCheck,
  ToggleLeft,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";

import QuickAction from "@/components/ui/buttons/QuickAction";

import ApprovalConfigTable from "./components/approval-config-table";
import ApprovalConfigEmpty from "./components/approval-config-empty";

import useApprovalConfig from "./hooks/use-approval-config";


/* =====================================================
   PAGE
===================================================== */

export default function Page() {

  const router =
    useRouter();


  const approval =
    useApprovalConfig();


  /* =====================================================
     OPEN FIRST GROUP
  ===================================================== */

  useEffect(() => {

    if (
      approval.groups.length === 0
    ) {
      return;
    }


    approval.setOpenGroup(
      (prev) => {

        if (
          Object.keys(prev).length > 0
        ) {
          return prev;
        }


        return {
          [approval.groups[0].key]:
            true,
        };

      },
    );

  }, [
    approval.groups,
    approval.setOpenGroup,
  ]);


  /* =====================================================
     CONFIG MAP
  ===================================================== */

  const configMap =
    useMemo(
      () => {

        return new Map(
          approval.configs.map(
            (config) => [
              String(
                config.menu_id,
              ),
              config,
            ],
          ),
        );

      },
      [
        approval.configs,
      ],
    );


  /* =====================================================
     LOADING
  ===================================================== */

  if (
    approval.loading
  ) {

    return (

      <div
        className="
          px-4
          pb-24
          sm:px-6
        "
      >

        <div
          className="
            space-y-6
          "
        >

          {/* =============================================
              HEADER SKELETON
          ============================================= */}

          <div
            className="
              h-32
              animate-pulse
              rounded-[28px]
              bg-[var(--surface-soft)]
            "
          />


          {/* =============================================
              GROUP SKELETON
          ============================================= */}

          <div
            className="
              space-y-4
            "
          >

            {[1, 2, 3].map(
              (item) => (

                <div
                  key={item}
                  className="
                    h-24
                    animate-pulse
                    rounded-[28px]
                    bg-[var(--surface-soft)]
                  "
                />

              ),
            )}

          </div>

        </div>

      </div>

    );

  }


  /* =====================================================
     EMPTY
  ===================================================== */

  const hasGroups =
    approval.groups.length > 0;


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div
      className="
        space-y-6
        px-4
        pb-24
        sm:px-6
      "
    >

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        title="Konfigurasi Approval"
        subtitle="Kelola capability approval pada menu Company, Add-on Level 4, dan Bidang Usaha."
        icon={ShieldCheck}
        actions={
          <QuickAction
            label="Kembali"
            icon={ArrowLeft}
            variant="secondary"
            size="sm"
            onClick={() => router.back()}
          />
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<CheckCircle2 size={21} />}
          title="Menggunakan Approval"
          value={approval.summary.supportedMenus}
          description="Menu dengan approval aktif"
          variant="glass"
        />
        <SummaryCard
          icon={<ToggleLeft size={21} />}
          title="Menu Normal"
          value={approval.summary.normalMenus}
          description="Menu tanpa approval aktif"
          variant="glass"
        />
        <SummaryCard
          icon={<Briefcase size={21} />}
          title="Bidang Usaha"
          value={approval.summary.bidangUsahaCount}
          description="Bidang usaha dalam konfigurasi approval"
          variant="glass"
        />
      </div>


      {/* =================================================
          GROUPS
      ================================================= */}

      {hasGroups ? (

        <ApprovalConfigTable

          groups={
            approval.groups
          }

          configMap={
            configMap
          }

          savingMenuId={
            approval.savingMenuId
          }

          savingGroupKey={
            approval.savingGroupKey
          }

          pendingChanges={
            approval.pendingChanges
          }

          openGroup={
            approval.openGroup
          }

          onToggleGroup={
            approval.toggleGroup
          }

          onToggleMenu={
            approval.toggleApproval
          }

          onSaveGroup={
            approval.saveGroup
          }

        />

      ) : (

        <ApprovalConfigEmpty

          icon={
            <FolderTree
              size={22}
            />
          }

          title="Belum ada menu"

          message="
            Belum terdapat menu atau bidang usaha
            yang dapat dikonfigurasi untuk approval.
          "

        />

      )}


      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          flex
          items-center
          justify-center
          gap-2
          px-4
          text-center
          text-xs
          leading-5
          text-[var(--text-muted)]
        "
      >

        <ShieldCheck
          size={13}
        />

        <span>
          Konfigurasi approval bersifat global
          dan berlaku sebagai capability sistem.
        </span>

      </div>

    </div>

  );

}

