// =================================================================================
// D:\aruna\apps\web\components\company\units\production\ProductionCommandCenter.tsx
// ==================================================================================

"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";

import {
  Factory,
  Clock3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Play,
  ShieldCheck,
  Truck,
  Search,
} from "lucide-react";

import BaseModal from "@/components/modals/BaseModal";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import StatCard from "@/components/ui/cards/StatCard";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";

type Stage =
  | "queue"
  | "process"
  | "qc"
  | "packing"
  | "done";

type Item = {
  id: string;
  product: string;
  qty: number;
  unit?: string;
  stage: Stage;
  pic?: string;
};

type Order = {
  id: string;
  code: string;
  customer: string;
  deadline?: string;
  pickup_time?: string;
  items: Item[];
  stage: Stage;
  pic?: string;
};

const stages: {
  key: Stage | "all";
  label: string;
}[] = [
  { key: "all", label: "Semua" },
  { key: "queue", label: "Queue" },
  { key: "process", label: "Produksi" },
  { key: "qc", label: "QC" },
  { key: "packing", label: "Packing" },
  { key: "done", label: "Selesai" },
];

const timelineSteps = [
  {
    key: "queue",
    label: "Queue",
    icon: Clock3,
  },
  {
    key: "process",
    label: "Process",
    icon: Play,
  },
  {
    key: "qc",
    label: "QC",
    icon: ShieldCheck,
  },
  {
    key: "packing",
    label: "Packing",
    icon: Truck,
  },
  {
    key: "done",
    label: "Done",
    icon: CheckCircle2,
  },
];

export default function ProductionCommandCenterV4({
  unitId,
}: {
  unitId: string;
}) {
  const [orders, setOrders] =
    useState<Order[]>([]);
  const [loading, setLoading] =
    useState(true);
  const [search, setSearch] =
    useState("");
  const [active, setActive] =
    useState<Stage | "all">("all");
  const [open, setOpen] =
    useState<Record<string, boolean>>(
      {},
    );

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const [selectedItem, setSelectedItem] =
    useState<any>(null);

  const [nextStatus, setNextStatus] =
    useState<Stage | null>(null);

  const getToken = () =>
    localStorage.getItem(
      "access_token",
    ) ||
    localStorage.getItem(
      "token",
    ) ||
    "";

  const loadOrders =
    useCallback(async () => {
      try {
        setLoading(true);

        const token =
          getToken();

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/production/${unitId}/orders`,
          {
            method: "GET",
            credentials:
              "include",
            headers: {
              "Content-Type":
                "application/json",
              ...(token
                ? {
                    Authorization: `Bearer ${token}`,
                  }
                : {}),
            },
          },
        );

        const json =
          await res.json();

        const raw =
          json?.data || [];

        const map =
          new Map<
            string,
            Order
          >();

        raw.forEach(
          (r: any) => {
            const key =
              String(
                r.order_id ||
                  r.order_number,
              );

            if (
              !map.has(key)
            ) {
              map.set(key, {
                id: key,
                code: r.order_number || "-",
                customer: r.customer_name || "-",
                deadline: r.pickup_date || "",
                pickup_time: r.pickup_time || "",
                items: [],
                stage: "queue",
                pic: r.production_pic || "-",
              });
            }

            const row = map.get(key,
              )!;

            const stage =
              mapStage(
                r.production_status,
                r.qc_status,
                r.packing_status,
              );

            row.items.push({
              id: String(r.order_item_id || r.id),
              product: r.product_name || "-",
              qty: Number(r.quantity || 0),
              unit: r.unit_name || r.unit || "Unit",
              stage,
              pic: r.production_pic || "-",
            });

            row.stage =
              getHighestStage(
                row.items.map(
                  (
                    x,
                  ) =>
                    x.stage,
                ),
              );
          },
        );

        setOrders(
          Array.from(
            map.values(),
          ),
        );
      } catch (
        err
      ) {
        console.error(
          err,
        );
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }, [unitId]);

  useEffect(() => {
    if (unitId)
      loadOrders();
  }, [
    unitId,
    loadOrders,
  ]);

  const updateProduction =
    async (
      itemId: string,
      status: string,
    ) => {
      try {
        const token =
          getToken();

        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/production/${itemId}/status`,
          {
            method:
              "PATCH",
            credentials:
              "include",
            headers: {
              "Content-Type":
                "application/json",
              ...(token
                ? {
                    Authorization: `Bearer ${token}`,
                  }
                : {}),
            },
            body: JSON.stringify(
              {
                status,
              },
            ),
          },
        );

        await loadOrders();
      } catch (
        err
      ) {
        console.error(
          err,
        );
      }
    };

  function askUpdate(
    item: Item,
    status: Stage
  ) {
    setSelectedItem(item);
    setNextStatus(status);
    setConfirmOpen(true);
  }

  async function confirmUpdate() {
    if (!selectedItem || !nextStatus)
      return;

    await updateProduction(
      selectedItem.id,
      nextStatus
    );

    setConfirmOpen(false);
    setSelectedItem(null);
    setNextStatus(null);
  }

  const filtered =
    useMemo(() => {
      return orders.filter(
        (o) => {
          const txt =
            `${o.code} ${o.customer} ${o.items
              .map(
                (
                  x,
                ) =>
                  x.product,
              )
              .join(
                " ",
              )}`.toLowerCase();

          const okText =
            txt.includes(
              search.toLowerCase(),
            );

          const okStage =
            active ===
              "all" ||
            o.stage ===
              active;

          return (
            okText &&
            okStage
          );
        },
      );
    }, [
      orders,
      search,
      active,
    ]);

  const count = (
    s: Stage,
  ) =>
    orders.filter(
      (
        x,
      ) =>
        x.stage ===
        s,
    ).length;

  if (loading) {
    return (
      <div className="p-10 text-center">
        Memuat data...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 pb-24">
      <PageHeader
        title="Production Command Center V4"
        subtitle="Executive Industrial Monitoring System"
        icon={
          <Factory
            size={
              22
            }
          />
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Queue"
          value={count(
            "queue",
          )}
        />
        <StatCard
          title="Produksi"
          value={count(
            "process",
          )}
        />
        <StatCard
          title="QC"
          value={count(
            "qc",
          )}
        />
        <StatCard
          title="Packing"
          value={count(
            "packing",
          )}
        />
        <StatCard
          title="Selesai"
          value={count(
            "done",
          )}
        />
      </div>

      <InteractiveCard className="p-5 space-y-4">
        <SearchInput
          placeholder="Cari order / customer / produk"
          value={
            search
          }
          onChange={
            setSearch
          }
        />

<div className="overflow-x-auto">
  <div className="min-w-[920px] flex items-center gap-0">
    {stages.map((s, i) => (
      <div key={s.key} className="flex items-center flex-1">
        <button
          onClick={() => setActive(s.key)}
          className={`w-9 h-9 rounded-full border-2 text-xs font-bold flex items-center justify-center transition ${
            active === s.key
              ? "border-green-500 bg-white"
              : "bg-white border-slate-300"
          }`}
        >
          {active === s.key ? (
            <span className="w-4 h-4 rounded-full bg-green-500" />
          ) : (
            i === 0 ? "All" : i
          )}
        </button>

        <div className="ml-2 mr-3 text-sm whitespace-nowrap font-medium">
          {s.label}
        </div>

        {i < stages.length - 1 && (
          <div className="h-[2px] bg-slate-300 flex-1" />
        )}
      </div>
    ))}
  </div>
</div>
      </InteractiveCard>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {filtered.map(
          (order) => {
            const isOpen =
              !!open[
                order.id
              ];

            return (
              <OrderCard
                key={order.id}
                order={order}
                unitId={unitId}
                open={isOpen}
                onToggle={() =>
                  setOpen(
                    (
                      prev,
                    ) => ({
                      ...prev,
                      [order.id]:
                        !prev[
                          order.id
                        ],
                    }),
                  )
                }
                onUpdate={updateProduction}
                askUpdate={askUpdate}
              />
            );
          },
        )}
      </div>
<BaseModal
  open={confirmOpen}
  onClose={() =>
    setConfirmOpen(false)
  }
  title="Konfirmasi Update Status"
>
  <div className="space-y-5">
    <div className="font-semibold">
      {selectedItem?.product}
    </div>

    <div>
      Ubah status ke
      <span className="ml-2 font-bold text-emerald-600 capitalize">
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

function OrderCard({
  order,
  unitId,
  open,
  onToggle,
  onUpdate,
  askUpdate,
}: any) {
  const [, setTick] =
    useState(0);

  useEffect(() => {
    const t =
      setInterval(
        () =>
          setTick(
            (
              x,
            ) =>
              x + 1,
          ),
        1000,
      );

    return () =>
      clearInterval(
        t,
      );
  }, []);

  const p =
    getProgress(
      order.items,
    );

  const doneCount =
    order.items.filter(
      (
        x: Item,
      ) =>
        x.stage ===
        "done",
    ).length;

  const totalQty =
    order.items.reduce(
      (
        a: number,
        b: Item,
      ) =>
        a +
        b.qty,
      0,
    );

  const cd =
    getCountdown(
      order.deadline,
      order.pickup_time
    );

  return (
    <GlassCard className="p-5 space-y-4">
      <div className="flex justify-between">
        <div>
          <div className="font-bold">
            {
              order.code
            }
          </div>
          <div className="text-xs text-muted-foreground">
            {
              order.customer
            }
          </div>
        </div>

        {order.stage ===
        "done" ? (
          <CheckCircle2 className="text-emerald-500" />
        ) : (
          <Clock3 className="text-amber-500" />
        )}
      </div>
        <div className="space-y-2">
          <div className="text-sm font-semibold">
            Produk : {order.items.length} Item
          </div>

          {order.items.map((item: Item) => (
            <div
              key={item.id}
              className="flex justify-between text-sm border-b pb-1 last:border-0"
            >
              <span className="truncate pr-3">
                {item.product}
              </span>

              <span className="whitespace-nowrap font-medium">
                Qty: {item.qty} Unit
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 text-xs gap-2">
          <div>
            Done: {doneCount}/{order.items.length}
          </div>

          <div>
            PIC: {order.pic}
          </div>
        </div>

      <div
        className={`text-sm font-semibold ${
          cd.late
            ? "text-red-500"
            : "text-green-600"
        }`}
      >
        Deadline:
        {" "}
        {formatDate(
          order.deadline,
        )}
        {" • "}
        {
          cd.text
        }
      </div>

      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full bg-teal-500"
          style={{
            width: `${p}%`,
          }}
        />
      </div>

      <div className="text-[11px] text-right">
        {p}% •{" "}
        {
          order.stage
        }
      </div>

      <button
        onClick={
          onToggle
        }
        className="w-full h-10 rounded-xl border text-sm flex items-center justify-center gap-2"
      >
        {open ? (
          <ChevronDown size={16} />
        ) : (
          <ChevronRight size={16} />
        )}
        Detail Produk
      </button>
      {open && (
        <div className="pt-2 border-t space-y-2">
          {order.items.map((item: Item) => {
            const isQueue =
              item.stage === "queue";

            const isProcess =
              item.stage === "process";

            const canFinish = [
              "qc",
              "packing",
            ].includes(item.stage);

            return (
              <div
                key={item.id}
                className="rounded-2xl border p-3 space-y-3"
              >
                <Link
                  href={`/dashboard/${unitId}/jasa-produksi/proses-produksi/${item.id}`}
                  className="block space-y-1"
                >
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>
                      {item.product}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      Qty {item.qty}
                    </span>
                  </div>

                  <div className="text-xs text-muted-foreground capitalize">
                    Status: {item.stage}
                  </div>
                </Link>

                <div className="grid grid-cols-5 gap-2">
                  {timelineSteps.map(
                    (step, i) => {
                      const current =
                        getCurrentIndex(
                          item.stage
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
                          onClick={() =>
                            askUpdate(
                              item,
                              step.key
                            )
                          }
                          className="flex flex-col items-center text-center disabled:opacity-40"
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
                              <CheckCircle2 size={16} />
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
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}

function getProgress(items: Item[]) {
  const map = {
    queue: 30,
    process: 60,
    qc: 80,
    packing: 92,
    done: 100,
  };
  const total = items.reduce(
    (sum, item) => sum + map[item.stage],
    0
  );
  return Math.round(total / items.length);
}

function mapStage(
  p?: string,
  q?: string,
  k?: string,
): Stage {
  const a = String(
    p || "",
  ).toLowerCase();

  const b = String(
    q || "",
  ).toLowerCase();

  const c = String(
    k || "",
  ).toLowerCase();

  if (
    a ===
      "done" ||
    c ===
      "packed"
  )
    return "done";

  if (
    a ===
      "packing" ||
    c ===
      "packing"
  )
    return "packing";

  if (
    a ===
      "qc" ||
    b ===
      "checking"
  )
    return "qc";

  if (
    a ===
    "process"
  )
    return "process";

  return "queue";
}

function getHighestStage(list: Stage[]): Stage {
  if (list.every(x => x === "done")) return "done";
  if (list.includes("queue")) return "queue";
  if (list.includes("process")) return "process";
  if (list.includes("qc")) return "qc";
  if (list.includes("packing")) return "packing";
  return "queue";
}

function getCountdown(
  deadline?: string,
  time?: string
) {
  if (!deadline) {
    return {
      text: "-",
      late: false,
    };
  }

  const datePart =
    String(deadline)
      .split("T")[0]
      .split("-");

  const year =
    Number(datePart[0]);

  const month =
    Number(datePart[1]) - 1;

  const day =
    Number(datePart[2]);

  const clock =
    String(
      time || "23:59:59"
    ).split(":");

  const hour =
    Number(clock[0] || 0);

  const minute =
    Number(clock[1] || 0);

  const second =
    Number(clock[2] || 0);

  const target =
    new Date(
      year,
      month,
      day,
      hour,
      minute,
      second
    ).getTime();

  let diff =
    target - Date.now();

  const late =
    diff < 0;

  if (late) {
    diff =
      Math.abs(diff);
  }

  const d =
    Math.floor(
      diff / 86400000
    );

  const h =
    Math.floor(
      (diff %
        86400000) /
        3600000
    );

  const m =
    Math.floor(
      (diff %
        3600000) /
        60000
    );

  const s =
    Math.floor(
      (diff %
        60000) /
        1000
    );

  return {
    late,
    text: `${d}h ${h}j ${m}m ${s}dtk`,
  };
}

function formatDate(v?: string) {
  if (!v) return "-";
  const d = new Date(v);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

function MiniBtn({
  icon,
  label,
  onClick,
  disabled,
}: any) {
  return (
    <button
      onClick={
        onClick
      }
      disabled={
        disabled
      }
      className="h-9 px-4 rounded-full border text-sm flex items-center gap-2 disabled:opacity-40"
    >
      {icon}
      {label}
    </button>
  );
}

function getCurrentIndex(
  stage: Stage
) {
  return [
    "queue",
    "process",
    "qc",
    "packing",
    "done",
  ].indexOf(stage);
}