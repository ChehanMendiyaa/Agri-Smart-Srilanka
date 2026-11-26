"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Plus, MapPin, Package, Check, X as XIcon } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Tabs,
  Modal,
  Field,
  Input,
  Select,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";

interface CultivationOption {
  _id: string;
  cropId: string;
  cropName: string;
  expectedHarvestDate: string;
  expectedYieldKg: number;
  contractedKg: number;
  status: string;
}

interface ListingItem {
  _id: string;
  cultivationId: string;
  farmName: string;
  districtName: string;
  cropId: string;
  cropName: string;
  quantityKg: number;
  remainingKg: number;
  expectedDate: string;
  askingPricePerKg: number;
  grade: string;
  status: string;
  farmerPhone: string;
}

interface OfferItem {
  _id: string;
  fromUserName: string;
  toUserName: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  message?: string;
  status: string;
  isIncoming: boolean;
}

interface OrderItem {
  _id: string;
  companyName: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  totalValueLKR: number;
  deliveryDate: string;
  status: string;
  grade: string;
}

const GRADES = [
  "Grade A (Export / Supermarket)",
  "Grade B (Standard Market)",
  "Grade C (Processing)",
] as const;

export default function HarvestManagementPage() {
  const { t } = useLanguage();
  const { pushToast } = useToast();
  const [tab, setTab] = useState("listings");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: listRes, isLoading, error, mutate } = useSWR<{ listings: ListingItem[] }>(
    "/api/harvest-listings?mine=true",
    swrFetcher
  );
  const { data: cultRes } = useSWR<{ cultivations: CultivationOption[] }>(
    "/api/cultivations",
    swrFetcher
  );
  const { data: offersRes, mutate: mutateOffers } = useSWR<{ offers: OfferItem[] }>(
    "/api/offers",
    swrFetcher
  );
  const { data: ordersRes, mutate: mutateOrders } = useSWR<{ orders: OrderItem[] }>(
    "/api/orders",
    swrFetcher
  );

  const listings = listRes?.listings || [];
  const cultivations = useMemo(
    () => (cultRes?.cultivations || []).filter((c) => c.status !== "Harvested"),
    [cultRes?.cultivations]
  );
  const incomingOffers = (offersRes?.offers || []).filter((o) => o.isIncoming);
  const orders = ordersRes?.orders || [];

  const [form, setForm] = useState({
    cultivationId: "",
    quantityKg: "1000",
    expectedDate: new Date(Date.now() + 21 * 86400_000).toISOString().slice(0, 10),
    askingPricePerKg: "150",
    grade: GRADES[0] as string,
  });

  useEffect(() => {
    if (!form.cultivationId && cultivations[0]) {
      const c = cultivations[0];
      setForm((prev) => ({
        ...prev,
        cultivationId: c._id,
        quantityKg: String(Math.max(100, Math.round(c.expectedYieldKg - c.contractedKg))),
        expectedDate: new Date(c.expectedHarvestDate).toISOString().slice(0, 10),
      }));
    }
  }, [cultivations, form.cultivationId]);

  const selectedCultivation = cultivations.find((c) => c._id === form.cultivationId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCultivation) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/harvest-listings", {
        method: "POST",
        body: JSON.stringify({
          cultivationId: selectedCultivation._id,
          cropId: selectedCultivation.cropId,
          quantityKg: Number(form.quantityKg),
          expectedDate: form.expectedDate,
          askingPricePerKg: Number(form.askingPricePerKg),
          grade: form.grade,
        }),
      });
      await mutate();
      setShowModal(false);
      pushToast({ title: "Harvest listing published to buyers.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Could not publish listing",
        description: err instanceof Error ? err.message : "Validation error.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (id: string) => {
    try {
      await apiFetch(`/api/harvest-listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Withdrawn" }),
      });
      await mutate();
      pushToast({ title: "Listing withdrawn.", tone: "info" });
    } catch (err) {
      pushToast({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Error withdrawing listing.",
        tone: "danger",
      });
    }
  };

  const handleOfferAction = async (offerId: string, action: "accept" | "reject") => {
    try {
      await apiFetch(`/api/offers/${offerId}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      await Promise.all([mutate(), mutateOffers(), mutateOrders()]);
      pushToast({
        title: action === "accept" ? "Offer accepted — order created!" : "Offer declined.",
        tone: action === "accept" ? "success" : "info",
      });
    } catch (err) {
      pushToast({
        title: "Offer update failed",
        description: err instanceof Error ? err.message : "Could not process offer.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Harvest Management"
        description="Publish upcoming harvest batches from your cultivations and accept commercial buyer offers."
        actions={
          <Button
            disabled={cultivations.length === 0}
            onClick={() => setShowModal(true)}
            leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Publish Harvest
          </Button>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "listings", label: "My Listings", count: listings.length },
          {
            id: "offers",
            label: "Incoming Offers",
            count: incomingOffers.filter((o) => o.status === "pending").length,
          },
          { id: "orders", label: "Orders", count: orders.length },
        ]}
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Unable to load harvest data" message={error.message} onRetry={() => mutate()} />
      ) : tab === "listings" ? (
        listings.length === 0 ? (
          <EmptyState
            title="No harvest listings published"
            description={
              cultivations.length === 0
                ? "Add a cultivation plot first before listing expected harvest."
                : "Publish a harvest batch to receive direct offers from buyers."
            }
            action={
              cultivations.length === 0 ? (
                <Link href="/farmer/cultivations" className="btn-primary text-xs">
                  Go to Cultivations
                </Link>
              ) : (
                <Button onClick={() => setShowModal(true)}>Publish Harvest</Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {listings.map((item) => (
              <Card key={item._id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-base text-slate-900">{item.cropName}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>
                          {item.farmName} ({item.districtName})
                        </span>
                      </p>
                    </div>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                  <div>
                    <span className="text-slate-500 block">Remaining</span>
                    <span className="font-semibold text-emerald-700">
                      {formatKg(item.remainingKg)}
                    </span>
                    <span className="text-2xs text-slate-500 block">of {formatKg(item.quantityKg)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Asking Price</span>
                    <span className="font-semibold text-slate-900">Rs. {item.askingPricePerKg}/kg</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Harvest Date</span>
                    <span className="font-semibold text-slate-900">
                      {new Date(item.expectedDate).toLocaleDateString("en-LK")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-600">{item.grade}</span>
                  {item.status !== "Withdrawn" && item.status !== "Sold Out" && (
                    <Button variant="ghost" size="sm" onClick={() => handleWithdraw(item._id)}>
                      Withdraw
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : tab === "offers" ? (
        incomingOffers.length === 0 ? (
          <EmptyState
            title="No incoming buyer offers yet"
            description="When a commercial buyer bids on your harvest listing, it appears here."
          />
        ) : (
          <div className="space-y-3">
            {incomingOffers.map((offer) => (
              <Card key={offer._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{offer.fromUserName}</span>
                    <StatusPill status={offer.status} />
                  </div>
                  <p className="text-xs text-slate-700">
                    {offer.cropName} · <strong>{formatKg(offer.quantityKg)}</strong> at{" "}
                    <strong className="text-emerald-700">Rs. {offer.pricePerKg}/kg</strong>
                  </p>
                  {offer.message && <p className="text-xs text-slate-500">{offer.message}</p>}
                </div>
                {offer.status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => handleOfferAction(offer._id, "accept")}
                      leftIcon={<Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOfferAction(offer._id, "reject")}
                      leftIcon={<XIcon className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )
      ) : orders.length === 0 ? (
        <EmptyState
          title="No confirmed harvest orders"
          description="Accepted buyer offers create confirmed harvest orders here."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => (
            <Card key={ord._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">{ord.cropName}</span>
                  <StatusPill status={ord.status} />
                </div>
                <p className="text-xs text-slate-600">
                  Buyer: <strong>{ord.companyName}</strong> · {formatKg(ord.quantityKg)} @ Rs.{" "}
                  {ord.pricePerKg}/kg
                </p>
                <p className="text-xs text-slate-500">
                  Delivery: {new Date(ord.deliveryDate).toLocaleDateString("en-LK")}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs text-slate-500 block">Contract Total</span>
                <span className="text-base font-bold text-emerald-700">
                  {formatCurrencyLKR(ord.totalValueLKR)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Publish Upcoming Harvest"
        description="Listings are linked to an active cultivation and cannot exceed uncontracted yield."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Cultivation Plot" htmlFor="hl-cult" required>
            <Select
              id="hl-cult"
              value={form.cultivationId}
              onChange={(e) => {
                const chosen = cultivations.find((c) => c._id === e.target.value);
                setForm((prev) => ({
                  ...prev,
                  cultivationId: e.target.value,
                  quantityKg: chosen
                    ? String(Math.max(100, Math.round(chosen.expectedYieldKg - chosen.contractedKg)))
                    : prev.quantityKg,
                  expectedDate: chosen
                    ? new Date(chosen.expectedHarvestDate).toISOString().slice(0, 10)
                    : prev.expectedDate,
                }));
              }}
            >
              {cultivations.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.cropName} ({formatKg(Math.max(0, c.expectedYieldKg - c.contractedKg))} {t.common.remaining})
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Listing Quantity (kg)" htmlFor="hl-qty" required>
              <Input
                id="hl-qty"
                type="number"
                min="1"
                value={form.quantityKg}
                onChange={(e) => setForm({ ...form, quantityKg: e.target.value })}
              />
            </Field>

            <Field label="Asking Price (Rs/kg)" htmlFor="hl-price" required>
              <Input
                id="hl-price"
                type="number"
                min="1"
                value={form.askingPricePerKg}
                onChange={(e) => setForm({ ...form, askingPricePerKg: e.target.value })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Expected Date" htmlFor="hl-date" required>
              <Input
                id="hl-date"
                type="date"
                value={form.expectedDate}
                onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
              />
            </Field>

            <Field label="Quality Grade" htmlFor="hl-grade" required>
              <Select
                id="hl-grade"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Publish Listing
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
