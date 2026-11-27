"use client";

import { useCallback, useEffect, useState } from "react";
import { getBillingInvoices, getBillingSubscriptions } from "../services/subscription-billing.service";
import type {
  BillingFilters,
  BillingInvoice,
  BillingTab,
  InvoiceSummary,
  SubscriptionFilters,
  BillingSubscription,
  SubscriptionSummary,
} from "../types/subscription-billing.types";

const EMPTY_INVOICE_SUMMARY: InvoiceSummary = { invoice_count: 0, paid_count: 0, unpaid_count: 0, overdue_count: 0, outstanding_amount: 0, paid_this_month: 0 };
const EMPTY_SUBSCRIPTION_SUMMARY: SubscriptionSummary = { subscription_count: 0, active_count: 0, attention_count: 0, monthly_recurring_value: 0 };

export function useSubscriptionBilling() {
  const [tab, setTab] = useState<BillingTab>("invoices");
  const [invoiceFilters, setInvoiceFilters] = useState<BillingFilters>({ search: "", status: "ALL", sourceType: "ALL" });
  const [subscriptionFilters, setSubscriptionFilters] = useState<SubscriptionFilters>({ search: "", status: "ALL", entityType: "ALL" });
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [invoiceSummary, setInvoiceSummary] = useState(EMPTY_INVOICE_SUMMARY);
  const [subscriptions, setSubscriptions] = useState<BillingSubscription[]>([]);
  const [subscriptionSummary, setSubscriptionSummary] = useState(EMPTY_SUBSCRIPTION_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "invoices") {
        const result = await getBillingInvoices(invoiceFilters);
        setInvoices(result.data || []);
        setInvoiceSummary(result.summary || EMPTY_INVOICE_SUMMARY);
      } else {
        const result = await getBillingSubscriptions(subscriptionFilters);
        setSubscriptions(result.data || []);
        setSubscriptionSummary(result.summary || EMPTY_SUBSCRIPTION_SUMMARY);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Data langganan dan tagihan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [invoiceFilters, subscriptionFilters, tab]);

  useEffect(() => { void reload(); }, [reload]);

  return {
    tab, setTab,
    invoiceFilters, setInvoiceFilters,
    subscriptionFilters, setSubscriptionFilters,
    invoices, invoiceSummary,
    subscriptions, subscriptionSummary,
    loading, error, reload,
  };
}
