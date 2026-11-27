"use client";

//==================================================================
// apps\web\shared\unit-features\pesanan\hooks\Orders.hooks.ts
//==================================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  sendOrderToKasir,
  updateOrder,
} from "../services/orders.service";

import type {
  Order,
  OrderFilter,
  OrderFormData,
  OrderMode,
  OrderSummary,
} from "../types/Orders.types";

import {
  createInitialOrderForm,
  filterOrders,
  filterOrdersByPeriod,
  getOrderSummary,
  mapOrder,
  mapOrders,
  mapOrderToForm,
} from "../utils/orders.utils";

//==================================================================
// PROPS
//==================================================================

type UseOrdersProps = {
  mode: OrderMode;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
};

//==================================================================
// HOOK
//==================================================================

export const useOrders = ({
  mode,
  entityId,
  fetchUrl,
  saveUrl,
}: UseOrdersProps) => {
  //================================================================
  // DATA
  //================================================================

  const [data, setData] =
    useState<Order[]>([]);

  //================================================================
  // FORM
  //================================================================

  const [form, setForm] =
    useState<OrderFormData>(() =>
      createInitialOrderForm(
        mode,
        entityId,
      ),
    );

  const [editId, setEditId] =
    useState<string | null>(null);

  //================================================================
  // FILTER
  //================================================================

  const [filter, setFilter] =
    useState<OrderFilter>({
      search: "",
      status: "",
      payment_status: "",
      production_status: "",
      period: "THIS_MONTH",
      dateFrom: "",
      dateTo: "",
    });

  //================================================================
  // VIEW
  //================================================================

  const [viewMode, setViewMode] =
    useState<"list" | "grid">(
      "list",
    );

  //================================================================
  // LOADING
  //================================================================

  const [loading, setLoading] =
    useState(true);

  //================================================================
  // ERROR
  //================================================================

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  //================================================================
  // SEND TO KASIR
  //================================================================

  const [sendId, setSendId] =
    useState<string | null>(null);

  //================================================================
  // DELETE
  //================================================================

  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  //================================================================
  // EXPANDED ROWS
  //================================================================

  const [expandedRows, setExpandedRows] =
    useState<Record<string, boolean>>(
      {},
    );

  //================================================================
  // LOAD ORDERS
  //================================================================

  const loadOrders =
    useCallback(async () => {
      if (!entityId || !fetchUrl) {
        setData([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMessage(null);

        const result =
          await getOrders(
            fetchUrl,
            mode,
            entityId,
          );

        setData(
          mapOrders(result),
        );
      } catch (error) {
        setData([]);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memuat data pesanan.",
        );
      } finally {
        setLoading(false);
      }
    }, [
      entityId,
      fetchUrl,
      mode,
    ]);

  //================================================================
  // LOAD SINGLE ORDER
  //================================================================

  const loadOrder =
    useCallback(
      async (
        id: string,
      ): Promise<Order | null> => {
        if (!id || !fetchUrl) {
          return null;
        }

        try {
          setErrorMessage(null);

          const result =
            await getOrder(
              fetchUrl,
              id,
            );

          const item =
            mapOrder(result);

          return item;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal memuat detail pesanan.",
          );

          return null;
        }
      },
      [fetchUrl],
    );

  //================================================================
  // LOAD
  //================================================================

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  //================================================================
  // RESET CONTEXT
  //================================================================

  useEffect(() => {
    setForm(
      createInitialOrderForm(
        mode,
        entityId,
      ),
    );

    setEditId(null);
    setSendId(null);
    setDeleteId(null);
    setExpandedRows({});
  }, [
    mode,
    entityId,
  ]);

  //================================================================
  // FILTERED DATA
  //================================================================

  const filtered =
    useMemo(
      () =>
        filterOrders(
          data,
          filter,
        ),
      [
        data,
        filter,
      ],
    );

  const summary =
    useMemo<OrderSummary>(
      () => getOrderSummary(filterOrdersByPeriod(data, filter)),
      [data, filter],
    );

  //================================================================
  // FORM CHANGE
  //================================================================

  const handleFormChange =
    useCallback(
      <
        K extends keyof OrderFormData,
      >(
        field: K,
        value: OrderFormData[K],
      ) => {
        setForm(
          (current) => ({
            ...current,
            [field]: value,
          }),
        );
      },
      [],
    );

  //================================================================
  // RESET FORM
  //================================================================

  const resetForm =
    useCallback(() => {
      setForm(
        createInitialOrderForm(
          mode,
          entityId,
        ),
      );

      setEditId(null);
    }, [
      mode,
      entityId,
    ]);

  //================================================================
  // OPEN CREATE
  //================================================================

  const openCreateForm =
    useCallback(() => {
      setErrorMessage(null);

      setForm(
        createInitialOrderForm(
          mode,
          entityId,
        ),
      );

      setEditId(null);
    }, [
      mode,
      entityId,
    ]);

  //================================================================
  // OPEN EDIT
  //================================================================

  const openEditForm =
    useCallback(
      (order: Order) => {
        setErrorMessage(null);

        setEditId(order.id);

        setForm(
          mapOrderToForm(
            order,
          ),
        );
      },
      [],
    );

  //================================================================
  // SAVE
  //================================================================

  const save =
    useCallback(
      async (
        formData: OrderFormData,
        orderId?: string | null,
      ): Promise<boolean> => {
        if (!entityId) {
          setErrorMessage(
            "Context tenant/unit tidak ditemukan.",
          );

          return false;
        }

        if (
          !formData.items.length
        ) {
          setErrorMessage(
            "Minimal harus ada satu item pesanan.",
          );

          return false;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          if (orderId) {
            await updateOrder(
              saveUrl,
              orderId,
              formData,
              mode,
              entityId,
            );
          } else {
            await createOrder(
              saveUrl,
              formData,
              mode,
              entityId,
            );
          }

          await loadOrders();

          setEditId(null);

          return true;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menyimpan pesanan.",
          );

          return false;
        } finally {
          setLoading(false);
        }
      },
      [
        entityId,
        saveUrl,
        mode,
        loadOrders,
      ],
    );

  //================================================================
  // SEND TO KASIR
  //================================================================

  const sendToKasir =
    useCallback(
      async (
        id?: string | null,
      ): Promise<boolean> => {
        const targetId =
          id ?? sendId;

        if (!targetId) {
          return false;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          await sendOrderToKasir(
            saveUrl,
            targetId,
          );

          setSendId(null);

          await loadOrders();

          return true;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengirim pesanan ke kasir.",
          );

          return false;
        } finally {
          setLoading(false);
        }
      },
      [
        saveUrl,
        sendId,
        loadOrders,
      ],
    );

  //================================================================
  // DELETE
  //================================================================

  const remove =
    useCallback(
      async (
        id?: string | null,
      ): Promise<boolean> => {
        const targetId =
          id ?? deleteId;

        if (!targetId) {
          return false;
        }

        try {
          setLoading(true);
          setErrorMessage(null);

          await deleteOrder(
            saveUrl,
            targetId,
          );

          setDeleteId(null);

          await loadOrders();

          return true;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menghapus pesanan.",
          );

          return false;
        } finally {
          setLoading(false);
        }
      },
      [
        saveUrl,
        deleteId,
        loadOrders,
      ],
    );

  //================================================================
  // TOGGLE ROW
  //================================================================

  const toggleExpanded =
    useCallback(
      (id: string) => {
        setExpandedRows(
          (current) => ({
            ...current,
            [id]:
              !current[id],
          }),
        );
      },
      [],
    );

  //================================================================
  // CLEAR ERROR
  //================================================================

  const clearError =
    useCallback(() => {
      setErrorMessage(null);
    }, []);

  //================================================================
  // RETURN
  //================================================================

  return {
    mode,
    entityId,

    data,
    setData,

    filtered,
    summary,

    form,
    setForm,

    editId,
    setEditId,

    filter,
    setFilter,

    viewMode,
    setViewMode,

    loading,
    errorMessage,

    sendId,
    setSendId,

    deleteId,
    setDeleteId,

    expandedRows,

    loadOrders,
    loadOrder,

    handleFormChange,

    resetForm,
    openCreateForm,
    openEditForm,

    save,
    sendToKasir,
    remove,

    toggleExpanded,

    clearError,
  };
};
