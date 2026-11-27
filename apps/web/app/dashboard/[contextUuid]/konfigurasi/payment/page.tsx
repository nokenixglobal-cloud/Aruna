//=================================================================
//apps\web\app\dashboard\[contextUuid]\konfigurasi\payment\page.tsx
//=================================================================

"use client";

import { useEffect, useState } from "react";
import {
  useParams,
  useRouter,
} from "next/navigation";
import {
	ArrowLeft,
  CreditCard,
  Landmark,
  WalletCards,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

const API =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api";

interface CashAccount {
  id: string;
  account_name?: string;
  accountName?: string;
  account_type?: string;
  accountType?: string;
  bank_name?: string;
  bankName?: string;
  account_number?: string;
  accountNumber?: string;
  account_holder_name?: string;
  accountHolderName?: string;
  bank_logo?: string | null;
  bankLogo?: string | null;
  is_active?: boolean;
  isActive?: boolean;
  unit_uuids?: string[];
  unitUuids?: string[];
}

interface PaymentMethod {
  id: string;
  name: string;
  type?: string;
  description?: string | null;
  is_active?: boolean;
  isActive?: boolean;
  unit_uuids?: string[];
  unitUuids?: string[];
}

interface UnitDetail {
  unit_name?: string;
  unitName?: string;
}

export default function PaymentPage() {
	const router = useRouter();
  const params = useParams<{
    contextUuid: string;
  }>();

  const unitUuid = params?.contextUuid;

  const [unitName, setUnitName] =
    useState("");

  const [cashAccounts, setCashAccounts] =
    useState<CashAccount[]>([]);

  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    if (!unitUuid) return;

    const load = async () => {
      try {
        setLoading(true);

        const [
          unitRes,
          accountsRes,
          methodsRes,
        ] = await Promise.all([
          fetch(
            `${API}/company-units/${unitUuid}`,
            {
              credentials: "include",
              cache: "no-store",
            },
          ),

          fetch(
            `${API}/company/accounting/cash-accounts`,
            {
              credentials: "include",
              cache: "no-store",
            },
          ),

          fetch(
            `${API}/company/accounting/payment-methods`,
            {
              credentials: "include",
              cache: "no-store",
            },
          ),
        ]);

        if (!unitRes.ok) {
          throw new Error(
            "Gagal mengambil data Unit Usaha.",
          );
        }

        if (!accountsRes.ok) {
          throw new Error(
            "Gagal mengambil cash accounts.",
          );
        }

        if (!methodsRes.ok) {
          throw new Error(
            "Gagal mengambil payment methods.",
          );
        }

        const unitJson =
          await unitRes.json();

        const accountsJson =
          await accountsRes.json();

        const methodsJson =
          await methodsRes.json();

        const unit: UnitDetail =
          unitJson?.data ??
          unitJson;

        const accounts =
          Array.isArray(accountsJson)
            ? accountsJson
            : accountsJson?.data ?? [];

        const methods =
          Array.isArray(methodsJson)
            ? methodsJson
            : methodsJson?.data ?? [];

        setUnitName(
          unit?.unit_name ??
          unit?.unitName ??
          "",
        );

        setCashAccounts(
          accounts.filter(
            (item: CashAccount) => {
              const active =
                item.is_active ??
                item.isActive ??
                true;

              const assignedUnits =
                item.unit_uuids ??
                item.unitUuids ??
                [];

              return (
                active &&
                assignedUnits
                  .map(String)
                  .includes(
                    String(unitUuid),
                  )
              );
            },
          ),
        );

        setPaymentMethods(
          methods.filter(
            (item: PaymentMethod) => {
              const active =
                item.is_active ??
                item.isActive ??
                true;

              const assignedUnits =
                item.unit_uuids ??
                item.unitUuids ??
                [];

              return (
                active &&
                assignedUnits
                  .map(String)
                  .includes(
                    String(unitUuid),
                  )
              );
            },
          ),
        );
      } catch (error) {
        console.error(
          "Load payment configuration error:",
          error,
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [unitUuid]);

  const displayUnitName =
    unitName || "Unit Usaha";

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
      "
    >
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}
			<PageHeader
				className="mt-6"
				actions={
					<ActionButton
						variant="secondary"
						icon={ArrowLeft}
						onClick={() =>
							router.back()
						}
					>
						Kembali
					</ActionButton>
				}
			/>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {[1, 2].map((item) => (
            <GlassCard
              key={item}
              mode="glass"
              className="animate-pulse"
            >
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-[var(--surface-soft)]" />

                  <div className="space-y-2">
                    <div className="h-4 w-36 rounded bg-[var(--surface-soft)]" />
                    <div className="h-3 w-52 rounded bg-[var(--surface-soft)]" />
                  </div>
                </div>

                <div className="h-20 rounded-xl bg-[var(--surface-soft)]" />
                <div className="h-20 rounded-xl bg-[var(--surface-soft)]" />
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* =================================================
              CASH ACCOUNTS
          ================================================= */}

          <GlassCard
            mode="glass"
            className="p-0"
          >
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <IconWrapper
                    icon={Landmark}
                    variant="success"
                    size={21}
                  />

                  <div>
                    <h2 className="text-base font-semibold">
                      Cash Accounts
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                      Akun kas yang tersedia untuk{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {displayUnitName}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <StatusPill
                  color="emerald"
                  variant="soft"
                  size="sm"
                >
                  {cashAccounts.length} akun
                </StatusPill>
              </div>

              <div className="mt-6">
                {cashAccounts.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    icon={
                      <Landmark
                        className="h-10 w-10"
                        strokeWidth={1.5}
                      />
                    }
                    title="Belum ada Cash Account"
                    description={`Belum ada akun kas yang tersedia untuk ${displayUnitName}.`}
                  />
                ) : (
                  <div className="space-y-3">
                    {cashAccounts.map(
                      (account) => {
                        const name =
                          account.account_name ??
                          account.accountName ??
                          "-";

                        const type =
                          account.account_type ??
                          account.accountType ??
                          "";

                        const bank =
                          account.bank_name ??
                          account.bankName;

                        const number =
                          account.account_number ??
                          account.accountNumber;

                        const holder =
                          account.account_holder_name ??
                          account.accountHolderName;

                        const logo =
                          account.bank_logo ??
                          account.bankLogo;

                        return (
                          <div
                            key={account.id}
                            className="
                              group
                              rounded-2xl
                              border
                              border-[var(--border-soft)]
                              bg-[var(--card)]
                              p-4
                              transition-all
                              duration-300
                              hover:-translate-y-0.5
                              hover:border-[var(--brand-primary-soft)]
                              hover:shadow-md
                            "
                          >
                            <div className="flex items-center gap-4">
                              {logo ? (
                                <div
                                  className="
                                    flex
                                    h-11
                                    w-11
                                    shrink-0
                                    items-center
                                    justify-center
                                    overflow-hidden
                                    rounded-xl
                                    border
                                    border-[var(--border-soft)]
                                    bg-[var(--surface-soft)]
                                  "
                                >
                                  <img
                                    src={logo}
                                    alt=""
                                    className="h-full w-full object-contain p-2"
                                  />
                                </div>
                              ) : (
                                <IconWrapper
                                  icon={WalletCards}
                                  variant="success"
                                  size={20}
                                />
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="truncate text-sm font-semibold text-[var(--fg)]">
                                    {name}
                                  </p>

                                  {type && (
                                    <StatusPill
                                      color="emerald"
                                      size="xs"
                                      variant="soft"
                                    >
                                      {type}
                                    </StatusPill>
                                  )}
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-soft)]">
                                  {bank && (
                                    <span>
                                      {bank}
                                    </span>
                                  )}

                                  {number &&
                                    bank && (
                                      <span className="opacity-40">
                                        •
                                      </span>
                                    )}

                                  {number && (
                                    <span className="font-medium">
                                      {number}
                                    </span>
                                  )}
                                </div>

                                {holder && (
                                  <p className="mt-1 text-xs text-[var(--text-soft)]">
                                    {holder}
                                  </p>
                                )}
                              </div>

                              <StatusPill
                                status={
                                  account.is_active ??
                                  account.isActive ??
                                  true
                                }
                                size="xs"
                              />
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>
          </GlassCard>

          {/* =================================================
              PAYMENT METHODS
          ================================================= */}

          <GlassCard
            mode="glass"
            className="p-0"
          >
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <IconWrapper
                    icon={CreditCard}
                    variant="primary"
                    size={21}
                  />

                  <div>
                    <h2 className="text-base font-semibold">
                      Payment Methods
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                      Metode pembayaran yang tersedia untuk{" "}
                      <span className="font-semibold text-[var(--fg)]">
                        {displayUnitName}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <StatusPill
                  color="blue"
                  variant="soft"
                  size="sm"
                >
                  {paymentMethods.length} metode
                </StatusPill>
              </div>

              <div className="mt-6">
                {paymentMethods.length === 0 ? (
                  <EmptyState
                    variant="compact"
                    icon={
                      <CreditCard
                        className="h-10 w-10"
                        strokeWidth={1.5}
                      />
                    }
                    title="Belum ada Payment Method"
                    description={`Belum ada metode pembayaran yang tersedia untuk ${displayUnitName}.`}
                  />
                ) : (
                  <div className="space-y-3">
                    {paymentMethods.map(
                      (method) => (
                        <div
                          key={method.id}
                          className="
                            group
                            rounded-2xl
                            border
                            border-[var(--border-soft)]
                            bg-[var(--card)]
                            p-4
                            transition-all
                            duration-300
                            hover:-translate-y-0.5
                            hover:border-[var(--brand-primary-soft)]
                            hover:shadow-md
                          "
                        >
                          <div className="flex items-center gap-4">
                            <IconWrapper
                              icon={CreditCard}
                              variant="primary"
                              size={20}
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate text-sm font-semibold text-[var(--fg)]">
                                  {method.name}
                                </p>

                                {method.type && (
                                  <StatusPill
                                    color="blue"
                                    size="xs"
                                    variant="soft"
                                  >
                                    {method.type}
                                  </StatusPill>
                                )}
                              </div>

                              {method.description && (
                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--text-soft)]">
                                  {method.description}
                                </p>
                              )}
                            </div>

                            <StatusPill
                              status={
                                method.is_active ??
                                method.isActive ??
                                true
                              }
                              size="xs"
                            />
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

