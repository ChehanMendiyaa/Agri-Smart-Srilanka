"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { Plus, Check, X as XIcon } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatKg } from "@/lib/utils";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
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
  Textarea,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";

interface BuyerRequirementItem {
  _id: string;
  cropId: string;
  cropName: string;
  targetQuantityKg: number;
  fulfilledKg: number;
  deadline: string;
  preferredDistricts: string[];
  maxPricePerKg: number;
  quality: string;
  status: string;
}

interface OfferItem {
  _id: string;
  fromUserName: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  message?: string;
  status: string;
  isIncoming: boolean;
}

export default function BuyerRequirementsPage() {
  const { pushToast } = useToast();
  const [tab, setTab] = useState("requirements");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: reqRes, isLoading, error, mutate } = useSWR<{ requirements: BuyerRequirementItem[] }>(
    "/api/buyer-requirements?mine=true",
    swrFetcher
  );
  const { data: offersRes, mutate: mutateOffers } = useSWR<{ offers: OfferItem[] }>(
    "/api/offers",
    swrFetcher
  );
  const { data: refData } = useSWR<{
    crops: Array<{ id: string; name: string }>;
    districts: DistrictOption[];
  }>("/api/reference", swrFetcher);

  const requirements = reqRes?.requirements || [];
  const incomingOffers = (offersRes?.offers || []).filter((o) => o.isIncoming);
  const crops = useMemo(() => refData?.crops ?? [], [refData?.crops]);
  const districts = useMemo(() => refData?.districts ?? [], [refData?.districts]);

  const [form, setForm] = useState({
    cropId: "",
    targetQuantityKg: "5000",
    maxPricePerKg: "320",
    deadline: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
    district: "Nuwara Eliya",
    quality: "Grade A, clean and sorted crates",
  });

  useEffect(() => {
    if (!form.cropId && crops[0]?.id) {
      setForm((prev) => ({ ...prev, cropId: crops[0].id }));
    }
  }, [crops, form.cropId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/buyer-requirements", {
        method: "POST",
        body: JSON.stringify({
          cropId: form.cropId,
          targetQuantityKg: Number(form.targetQuantityKg),
          maxPricePerKg: Number(form.maxPricePerKg),
          deadline: form.deadline,
          preferredDistricts: [form.district],
          quality: form.quality,
        }),
      });
      await mutate();
      setShowModal(false);
      pushToast({
        title: "Requirement published",
        description: `Farmers in ${form.district} have been notified.`,
        tone: "success",
      });
    } catch (err) {
      pushToast({
        title: "Failed to post requirement",
        description: err instanceof Error ? err.message : "Validation error.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseReq = async (id: string) => {
    try {
      await apiFetch(`/api/buyer-requirements/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Closed" }),
      });
      await mutate();
      pushToast({ title: "Requirement closed.", tone: "info" });
    } catch (err) {
      pushToast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Could not close requirement.",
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
      await Promise.all([mutate(), mutateOffers()]);
      pushToast({
        title: action === "accept" ? "Grower offer accepted — order confirmed!" : "Offer declined.",
        tone: action === "accept" ? "success" : "info",
      });
    } catch (err) {
      pushToast({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Could not update offer.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement Requirements"
        description="Publish crop purchasing targets to farmers in preferred districts and review supply offers."
        actions={
          <Button
            onClick={() => setShowModal(true)}
            leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Post Requirement
          </Button>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { id: "requirements", label: "My Requirements", count: requirements.length },
          {
            id: "offers",
            label: "Farmer Offers",
            count: incomingOffers.filter((o) => o.status === "pending").length,
          },
        ]}
      />

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Unable to load requirements" message={error.message} onRetry={() => mutate()} />
      ) : tab === "requirements" ? (
        requirements.length === 0 ? (
          <EmptyState
            title="No procurement requirements posted"
            description="Create a crop requirement to notify matching farmers directly."
            action={<Button onClick={() => setShowModal(true)}>Post First Requirement</Button>}
          />
        ) : (
          <div className="space-y-3">
            {requirements.map((reqItem) => (
              <Card
                key={reqItem._id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-base text-slate-900">{reqItem.cropName}</h2>
                    <StatusPill status={reqItem.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    Seeking <strong className="text-slate-900">{formatKg(reqItem.targetQuantityKg)}</strong> (
                    {formatKg(reqItem.fulfilledKg)} fulfilled) · Max{" "}
                    <strong className="text-emerald-700">Rs. {reqItem.maxPricePerKg}/kg</strong>
                  </p>
                  <p className="text-xs text-slate-500">
                    Specs: {reqItem.quality} · Deadline:{" "}
                    {new Date(reqItem.deadline).toLocaleDateString("en-LK")}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <div className="text-xs text-slate-500">
                    Districts:{" "}
                    <strong className="text-slate-800">{reqItem.preferredDistricts.join(", ")}</strong>
                  </div>
                  {reqItem.status !== "Closed" && (
                    <Button variant="ghost" size="sm" onClick={() => handleCloseReq(reqItem._id)}>
                      Close Requirement
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : incomingOffers.length === 0 ? (
        <EmptyState
          title="No grower supply offers yet"
          description="Farmers matching your requirements will submit offers here."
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
                  {offer.cropName} · <strong>{formatKg(offer.quantityKg)}</strong> at Rs.{" "}
                  {offer.pricePerKg}/kg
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
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Post Crop Requirement">
        <form onSubmit={handleAdd} className="space-y-4">
          <Field label="Crop" htmlFor="req-crop" required>
            <Select
              id="req-crop"
              value={form.cropId}
              onChange={(e) => setForm({ ...form, cropId: e.target.value })}
            >
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Target Volume (kg)" htmlFor="req-qty" required>
              <Input
                id="req-qty"
                type="number"
                min="1"
                value={form.targetQuantityKg}
                onChange={(e) => setForm({ ...form, targetQuantityKg: e.target.value })}
              />
            </Field>

            <Field label="Max Budget (Rs/kg)" htmlFor="req-budget" required>
              <Input
                id="req-budget"
                type="number"
                min="1"
                value={form.maxPricePerKg}
                onChange={(e) => setForm({ ...form, maxPricePerKg: e.target.value })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Preferred District" htmlFor="req-dist" required>
              <Select
                id="req-dist"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Delivery Deadline" htmlFor="req-deadline" required>
              <Input
                id="req-deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Quality Specifications" htmlFor="req-specs" required>
            <Textarea
              id="req-specs"
              rows={2}
              value={form.quality}
              onChange={(e) => setForm({ ...form, quality: e.target.value })}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Publish Requirement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
