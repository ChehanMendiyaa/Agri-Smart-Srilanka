"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { FileText, Truck, CheckCircle2 } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Modal,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";

interface OrderItem {
  _id: string;
  farmerName: string;
  companyName: string;
  district: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  totalValueLKR: number;
  deliveryDate: string;
  status: string;
  grade: string;
}

export default function BuyerOrdersPage() {
  const { pushToast } = useToast();
  const [contractModal, setContractModal] = useState<OrderItem | null>(null);

  const { data, isLoading, error, mutate } = useSWR<{ orders: OrderItem[] }>(
    "/api/orders",
    swrFetcher
  );

  const orders = data?.orders || [];

  const updateOrderStatus = async (orderId: string, status: "In Transit" | "Delivered") => {
    try {
      await apiFetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await mutate();
      pushToast({ title: `Order marked ${status}`, tone: "success" });
    } catch (err) {
      pushToast({
        title: "Status update failed",
        description: err instanceof Error ? err.message : "Invalid transition.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders & Contracts"
        description="Track confirmed harvest contracts, transit status, and final delivery confirmation."
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Unable to load orders" message={error.message} onRetry={() => mutate()} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No purchase orders yet"
          description="Accepted offers from farmers create tracked harvest orders here."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => (
            <Card
              key={ord._id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-slate-500">
                    #{ord._id.slice(-6).toUpperCase()}
                  </span>
                  <StatusPill status={ord.status} />
                  <span className="text-xs text-slate-500">{ord.grade}</span>
                </div>

                <h2 className="text-base font-semibold text-slate-900">
                  {ord.cropName} · {formatKg(ord.quantityKg)}
                </h2>

                <p className="text-xs text-slate-600">
                  Grower: <strong className="text-slate-900">{ord.farmerName}</strong> ({ord.district})
                </p>

                <p className="text-xs text-slate-500">
                  Delivery:{" "}
                  <strong className="text-slate-700">
                    {new Date(ord.deliveryDate).toLocaleDateString("en-LK")}
                  </strong>{" "}
                  · Rs. {ord.pricePerKg}/kg
                </p>
              </div>

              <div className="shrink-0 flex flex-col items-start md:items-end gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                <div className="text-left md:text-right">
                  <span className="text-xs text-slate-500 block">Contract Value</span>
                  <span className="text-lg font-bold text-emerald-700">
                    {formatCurrencyLKR(ord.totalValueLKR)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ord.status === "Confirmed" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateOrderStatus(ord._id, "In Transit")}
                      leftIcon={<Truck className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Mark In Transit
                    </Button>
                  )}
                  {(ord.status === "Confirmed" || ord.status === "In Transit") && (
                    <Button
                      size="sm"
                      onClick={() => updateOrderStatus(ord._id, "Delivered")}
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Mark Delivered
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setContractModal(ord)}
                    leftIcon={<FileText className="w-3.5 h-3.5" aria-hidden="true" />}
                  >
                    Contract
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(contractModal)}
        onClose={() => setContractModal(null)}
        title="Harvest Supply Contract Summary"
      >
        {contractModal && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Order ID</span>
                <strong className="font-mono">{contractModal._id}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Crop & Grade</span>
                <strong>
                  {contractModal.cropName} ({contractModal.grade})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Grower</span>
                <strong>
                  {contractModal.farmerName} ({contractModal.district})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Buyer</span>
                <strong>{contractModal.companyName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Quantity & Rate</span>
                <strong>
                  {formatKg(contractModal.quantityKg)} @ Rs. {contractModal.pricePerKg}/kg
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-semibold">Total Contract Value</span>
                <strong className="text-emerald-700">
                  {formatCurrencyLKR(contractModal.totalValueLKR)}
                </strong>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setContractModal(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
