//=============================================================================
// D:\aruna\apps\web\components\company\units\production\ProductionTimeline.tsx
//=============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Factory,
  ClipboardList,
  CreditCard,
  PlayCircle,
  ShieldCheck,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock3,
  Search,
  User,
  CalendarDays,
  AlertTriangle,
  Boxes,
} from "lucide-react";
import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatusPill from "@/components/ui/common/StatusPill";

type Props = {
  unitId: string;
};

type Row = {
  order_item_id: string;
  order_id: string;
  order_number: string;
  customer_name: string;
  production_pic?: string;
  product_name: string;
  quantity: number | string;
  production_status: string;
  pickup_date?: string;
  pickup_time?: string;
  created_at?: string;
  production_started_at?: string;
  qc_checked_at?: string;
  packed_at?: string;
  production_finished_at?: string;
};

const STATUS_ORDER = [
  "queue",
  "process",
  "qc",
  "packing",
  "done",
] as const;

const timelineSteps = [
  {
    key: "queue",
    label: "Queue",
    icon: Clock3,
  },
  {
    key: "process",
    label: "Process",
    icon: Factory,
  },
  {
    key: "qc",
    label: "QC",
    icon: ShieldCheck,
  },
  {
    key: "packing",
    label: "Packing",
    icon: Boxes,
  },
  {
    key: "done",
    label: "Done",
    icon: CheckCircle2,
  },
];

type EventItem = {
  time: string;
  title: string;
  desc: string;
  done: boolean;
  icon: any;
};

export default function ProductionTimeline({
  unitId,
}: Props) {
  const [loading, setLoading] =
    useState(true);

  const [rows, setRows] = useState<
    Row[]
  >([]);

  const [search, setSearch] =
    useState("");

  const [selectedId, setSelectedId] =
    useState("");

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [selectedRow, setSelectedRow] =
    useState<Row | null>(null);

  const [nextStatus, setNextStatus] =
    useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/production/${unitId}/orders`,
          {
            credentials: "include",
          }
        );

        const json =
          await res.json();

        const data =
          json?.data || [];

        setRows(data);

        if (
          data.length &&
          !selectedId
        ) {
          setSelectedId(
            data[0]
              .order_item_id
          );
        }
      } catch (err) {
        console.error(err);
        setRows([]);
      } finally {
        setLoading(false);
      }
    };

    if (unitId) load();
  }, [unitId]);

  const filtered =
    useMemo(() => {
      return rows.filter(
        (x) => {
          const txt =
            `${x.order_number} ${x.customer_name} ${x.product_name}`.toLowerCase();

          return txt.includes(
            search.toLowerCase()
          );
        }
      );
    }, [rows, search]);

function getCurrentIndex(
  current?: string
) {
  const i =
    STATUS_ORDER.indexOf(
      (current ||
        "queue") as any
    );

  return i < 0 ? 0 : i;
}

function askUpdate(
  row: Row,
  status: string
) {
  setSelectedRow(row);
  setNextStatus(status);
  setConfirmOpen(true);
}

async function confirmUpdate() {
  if (!selectedRow) return;

  const prev = [...rows];

  const now =
    new Date().toISOString();

  const patchTime: any = {
    process:
      "production_started_at",
    qc: "qc_checked_at",
    packing: "packed_at",
    done: "production_finished_at",
  };

  const field =
    patchTime[nextStatus];

  setRows((old) =>
    old.map((x) =>
      x.order_item_id ===
      selectedRow.order_item_id
        ? {
            ...x,
            production_status:
              nextStatus,
            ...(field
              ? {
                  [field]:
                    now,
                }
              : {}),
          }
        : x
    )
  );

  try {
    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/production/${selectedRow.order_id}/status`,
      {
        method: "PATCH",
        credentials:
          "include",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
        }),
      }
    );
  } catch {
    setRows(prev);
  }

  setConfirmOpen(false);
}

  const selected =
    filtered.find(
      (x) =>
        x.order_item_id ===
        selectedId
    ) ||
    filtered[0] ||
    null;

  const count = (
    s: string
  ) =>
    rows.filter(
      (x) =>
        String(
          x.production_status
        ).toLowerCase() === s
    ).length;

  const progress = (
    s: string
  ) => {
    const v = String(
      s || ""
    ).toLowerCase();

    if (v === "done")
      return 100;
    if (
      v === "packing"
    )
      return 85;
    if (v === "qc")
      return 72;
    if (
      v === "process"
    )
      return 55;

    return 20;
  };

  const fmtDate = (
    d?: string,
    t?: string
  ) => {
    if (!d)
      return "-";

    const x =
      new Date(d);

    const dd = String(
      x.getDate()
    ).padStart(2, "0");

    const mm = String(
      x.getMonth() + 1
    ).padStart(2, "0");

    const yy =
      x.getFullYear();

    return `${dd}-${mm}-${yy} || ${
      t || "-"
    }`;
  };

  const makeEvents =
    (
      row: Row
    ): EventItem[] => {
      const p =
        String(
          row.production_status
        ).toLowerCase();

      return [
        {
          time:
            row.created_at ||
            "",
          title:
            "Pesanan Dibuat",
          desc:
            row.order_number,
          done: true,
          icon: ClipboardList,
        },
        {
          time:
            row.created_at ||
            "",
          title:
            "Masuk Queue",
          desc:
            "Menunggu produksi",
          done: true,
          icon: Clock3,
        },
        {
          time:
            row.production_started_at ||
            "",
          title:
            "Produksi Dimulai",
          desc:
            row.production_pic ||
            "-",
          done: [
            "process",
            "qc",
            "packing",
            "done",
          ].includes(p),
          icon: PlayCircle,
        },
        {
          time:
            row.qc_checked_at ||
            "",
          title:
            "Quality Control",
          desc:
            "Pengecekan hasil",
          done: [
            "qc",
            "packing",
            "done",
          ].includes(p),
          icon: ShieldCheck,
        },
        {
          time:
            row.packed_at ||
            "",
          title: "Packing",
          desc:
            "Siap kirim",
          done: [
            "packing",
            "done",
          ].includes(p),
          icon: PackageCheck,
        },
        {
          time:
            row.production_finished_at || "",
          title: "Selesai",
          desc: "Closed",
          done:
            p === "done",
          icon: CheckCircle2,
        },
      ];
    };

  if (loading) {
    return (
      <div className="p-10 text-center">
        Memuat timeline...
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 space-y-6">

      <PageHeader
        title="Production Timeline"
        subtitle="Audit trail & perjalanan order produksi"
        icon={
          <Factory size={22} />
        }
      />

      {/* KPI */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Total Job"
          value={
            rows.length
          }
        />

        <StatCard
          title="Queue"
          value={count(
            "queue"
          )}
        />

        <StatCard
          title="Process"
          value={count(
            "process"
          )}
        />

        <StatCard
          title="Done"
          value={count(
            "done"
          )}
        />

      </div>

      {/* SEARCH */}
      <GlassCard className="p-3">
        <SearchInput
          placeholder="Cari order / customer / produk"
          value={search}
          onChange={setSearch}
        />
      </GlassCard>

      <div className="grid xl:grid-cols-[420px_1fr] gap-6">

        {/* LEFT LIST */}
        <div className="space-y-4">

          {filtered.map(
            (row) => {
              const active =
                selectedId ===
                row.order_item_id;

              const p =
                progress(
                  row.production_status
                );

              return (
                <InteractiveCard
                  key={
                    row.order_item_id
                  }
                  onClick={() =>
                    setSelectedId(
                      row.order_item_id
                    )
                  }
                  className={`p-4 cursor-pointer border transition ${
                    active
                      ? "border-primary ring-2 ring-primary/20"
                      : ""
                  }`}
                >
                  <div className="space-y-3">

                    <div className="flex justify-between gap-3">
                      <div>
                        <div className="font-bold">
                          {
                            row.order_number
                          }
                        </div>

                        <div className="text-sm text-muted-foreground">
                          {
                            row.product_name
                          }
                        </div>
                      </div>

                      <StatusPill
                        status={
                          row.production_status
                        }
                      />
                    </div>

                    <div className="text-sm">
                      {
                        row.customer_name
                      }
                    </div>

<div className="grid grid-cols-5 gap-2">
  {timelineSteps.map(
    (step, i) => {
      const current =
        getCurrentIndex(
          row.production_status
        );

      const isDone =
        i < current;

      const isActive =
        i === current;

      const isNext =
        i === current + 1;

      const Icon =
        step.icon;

      return (
        <button
          key={step.key}
          disabled={!isNext}
          onClick={(e) => {
            e.stopPropagation();
            askUpdate(
              row,
              step.key
            );
          }}
          className="flex flex-col items-center text-center disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <div
            className={`h-8 w-8 rounded-full flex items-center justify-center ${
              isDone
                ? "bg-emerald-500 text-white"
                : isActive
                ? "bg-white border-2 border-emerald-500 text-emerald-600"
                : isNext
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {isDone ? (
              <CheckCircle2
                size={16}
              />
            ) : (
              <Icon size={15} />
            )}
          </div>

          <div className="mt-1 text-[10px] font-semibold">
            {step.label}
          </div>
        </button>
      );
    }
  )}
</div>

                    <div className="text-xs opacity-60">
                      Deadline:{" "}
                      {fmtDate(
                        row.pickup_date,
                        row.pickup_time
                      )}
                    </div>

                  </div>
                </InteractiveCard>
              );
            }
          )}

        </div>

        {/* RIGHT DETAIL */}
        <div>
          {!selected ? (
            <GlassCard className="p-10 text-center text-muted-foreground">
              Tidak ada data
            </GlassCard>
          ) : (
            <GlassCard className="p-6 space-y-6">

              {/* HEADER */}
              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <div className="text-2xl font-bold">
                    {
                      selected.order_number
                    }
                  </div>

                  <div className="text-sm text-muted-foreground mt-1">
                    {
                      selected.product_name
                    }
                  </div>
                </div>

                <div className="space-y-2 text-sm">

                  <Info
                    icon={
                      <User size={15} />
                    }
                    text={
                      selected.customer_name
                    }
                  />

                  <Info
                    icon={
                      <CalendarDays size={15} />
                    }
                    text={fmtDate(
                      selected.pickup_date,
                      selected.pickup_time
                    )}
                  />

                </div>

              </div>

              {/* TIMELINE */}
<div className="grid grid-cols-5 gap-3">
  {timelineSteps.map(
    (step, i) => {
      const current =
        getCurrentIndex(
          selected.production_status
        );

      const isDone =
        i < current;

      const isActive =
        i === current;

      const Icon =
        step.icon;

      const times: any = {
        queue:
          selected.created_at,
        process:
          selected.production_started_at,
        qc:
          selected.qc_checked_at,
        packing:
          selected.packed_at,
        done:
          selected.production_finished_at,
      };

      return (
        <div
          key={step.key}
          className="text-center"
        >
          <div
            className={`mx-auto h-10 w-10 rounded-full flex items-center justify-center ${
              isDone
                ? "bg-emerald-500 text-white"
                : isActive
                ? "border-2 border-emerald-500 text-emerald-600"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {isDone ? (
              <CheckCircle2 size={18} />
            ) : (
              <Icon size={18} />
            )}
          </div>

          <div className="mt-2 text-sm font-semibold">
            {step.label}
          </div>

          <div className="text-[11px] text-slate-400">
            {times[step.key]
              ? new Date(
                  times[
                    step.key
                  ]
                ).toLocaleString(
                  "id-ID",
                  {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )
              : "-"}
          </div>
        </div>
      );
    }
  )}
</div>

            </GlassCard>
          )}
        </div>

      </div>
<BaseModal
  open={confirmOpen}
  onClose={() =>
    setConfirmOpen(false)
  }
  title="Konfirmasi Update Status"
>
  <div className="space-y-5">
    <div>
      Order:
      <span className="font-bold ml-2">
        {selectedRow?.order_number}
      </span>
    </div>

    <div>
      Ubah status ke
      <span className="font-bold text-emerald-600 ml-2 capitalize">
        {nextStatus}
      </span>
      ?
    </div>

    <div className="flex justify-end gap-3">
      <button
        onClick={() =>
          setConfirmOpen(false)
        }
        className="h-10 px-4 rounded-xl border"
      >
        Batal
      </button>

      <button
        onClick={
          confirmUpdate
        }
        className="h-10 px-4 rounded-xl bg-slate-900 text-white"
      >
        Ya, Update
      </button>
    </div>
  </div>
</BaseModal>      
    </div>
  );
}

function Info({
  icon,
  text,
}: any) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span>{text}</span>
    </div>
  );
}