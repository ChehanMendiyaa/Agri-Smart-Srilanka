"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { Phone, ArrowRight } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatKg } from "@/lib/utils";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Modal,
  Field,
  Input,
  Textarea,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
  BuyerLogo,
  CropImage,
} from "@/components/ui";

interface BuyerReqItem {
  _id: string;
  buyerName: string;
  companyName: string;
  buyerPhone: string;
  cropId: string;
  cropName: string;
  targetQuantityKg: number;
  fulfilledKg: number;
  deadline: string;
  preferredDistricts: string[];
  maxPricePerKg: number;
  quality: string;
  status: string;
  matchScore: number | null;
}

export default function FindBuyersPage() {
  const { pushToast } = useToast();
  const [offerModal, setOfferModal] = useState<BuyerReqItem | null>(null);
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, error, mutate } = useSWR<{ requirements: BuyerReqItem[] }>(
    "/api/buyer-requirements",
    swrFetcher
  );

  const requirements = (data?.requirements || []).filter((r) => r.status !== "Closed");

  const openOffer = (reqItem: BuyerReqItem) => {
    setOfferModal(reqItem);
    setQty("");
    setPrice(String(reqItem.maxPricePerKg));
    setMessage("");
  };

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerModal) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/offers", {
        method: "POST",
        body: JSON.stringify({
          requirementId: offerModal._id,
          quantityKg: Number(qty),
          pricePerKg: Number(price),
          message: message.trim() || undefined,
        }),
      });
      pushToast({
        title: `Supply offer sent to ${offerModal.companyName}`,
        tone: "success",
      });
      setOfferModal(null);
    } catch (err) {
      pushToast({
        title: "Offer failed",
        description: err instanceof Error ? err.message : "Could not send supply offer.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commercial Buyers"
        description="Connect directly with registered supermarkets, wholesalers, and processors ranked by crop and district match."
      />

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load buyer requirements"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : requirements.length === 0 ? (
        <EmptyState
          title="No active buyer requirements"
          description="Check back later when commercial buyers publish new procurement requests."
        />
      ) : (
        <div className="space-y-4">
          {requirements.map((reqItem) => (
            <Card
              key={reqItem._id}
              className="group flex flex-col md:flex-row md:items-center justify-between gap-5 hover-lift"
            >
              <div className="flex items-start gap-4 min-w-0">
              <div className="relative shrink-0">
                <BuyerLogo name={reqItem.companyName} />
                <CropImage
                  cropId={reqItem.cropId}
                  alt={reqItem.cropName}
                  className="absolute -bottom-2.5 -right-2.5 h-6 w-6 rounded-lg ring-2 ring-white"
                />
              </div>
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={reqItem.companyName} tone="info" />
                  {reqItem.matchScore !== null && (
                    <StatusPill
                      status={`${reqItem.matchScore}% Match`}
                      tone={reqItem.matchScore >= 70 ? "success" : "neutral"}
                    />
                  )}
                  <span className="text-xs text-slate-500">Officer: {reqItem.buyerName}</span>
                </div>

                <h2 className="text-base font-semibold text-slate-900">
                  Seeking {formatKg(reqItem.targetQuantityKg)} of {reqItem.cropName}
                </h2>

                <p className="text-xs text-slate-600 max-w-xl leading-relaxed">{reqItem.quality}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                  <span>
                    Districts:{" "}
                    <strong className="text-slate-800">{reqItem.preferredDistricts.join(", ")}</strong>
                  </span>
                  <span>
                    Max Budget:{" "}
                    <strong className="text-emerald-700">Rs. {reqItem.maxPricePerKg}/kg</strong>
                  </span>
                  <span>
                    Deadline:{" "}
                    <strong className="text-slate-800">
                      {new Date(reqItem.deadline).toLocaleDateString("en-LK")}
                    </strong>
                  </span>
                </div>
              </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => openOffer(reqItem)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Submit Offer
                </Button>
                {reqItem.buyerPhone && (
                  <a href={`tel:${reqItem.buyerPhone}`} className="btn-secondary text-xs">
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Call Buyer</span>
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(offerModal)}
        onClose={() => setOfferModal(null)}
        title={offerModal ? `Submit Supply Offer — ${offerModal.cropName}` : ""}
        description={offerModal ? `To ${offerModal.companyName}` : undefined}
      >
        <form onSubmit={handleSubmitOffer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Quantity to Supply (kg)" htmlFor="offer-qty" required>
              <Input
                id="offer-qty"
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </Field>

            <Field label="Offered Price (Rs/kg)" htmlFor="offer-price" required>
              <Input
                id="offer-price"
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Message to Buyer (Optional)" htmlFor="offer-msg">
            <Textarea
              id="offer-msg"
              rows={2}
              placeholder="Harvest readiness, packing, or transport note..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOfferModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Send Supply Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
