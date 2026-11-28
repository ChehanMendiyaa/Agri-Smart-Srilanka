"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { ShoppingCart, Search, MapPin, Phone, Package } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatKg } from "@/lib/utils";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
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

interface HarvestListingItem {
  _id: string;
  farmName: string;
  farmerName: string;
  farmerPhone: string;
  cropId: string;
  cropName: string;
  districtId: string;
  districtName: string;
  quantityKg: number;
  remainingKg: number;
  expectedDate: string;
  askingPricePerKg: number;
  referenceWholesaleLKR: number | null;
  grade: string;
  status: string;
}

export default function BuyerMarketplacePage() {
  const { pushToast } = useToast();
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [gradeFilter, setGradeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [offerListing, setOfferListing] = useState<HarvestListingItem | null>(null);
  const [offerQty, setOfferQty] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [offerMsg, setOfferMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);

  const queryParams = new URLSearchParams();
  if (districtFilter !== "ALL") queryParams.set("districtId", districtFilter);
  if (gradeFilter !== "ALL") queryParams.set("grade", gradeFilter);
  if (searchQuery.trim()) queryParams.set("search", searchQuery.trim());

  const { data, isLoading, error, mutate } = useSWR<{ listings: HarvestListingItem[] }>(
    `/api/harvest-listings?${queryParams.toString()}`,
    swrFetcher
  );

  const districts = refData?.districts || [];
  const listings = data?.listings || [];

  const openOffer = (item: HarvestListingItem) => {
    setOfferListing(item);
    setOfferQty(String(item.remainingKg));
    setOfferPrice(String(item.askingPricePerKg));
    setOfferMsg("");
  };

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerListing) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/offers", {
        method: "POST",
        body: JSON.stringify({
          listingId: offerListing._id,
          quantityKg: Number(offerQty),
          pricePerKg: Number(offerPrice),
          message: offerMsg.trim() || undefined,
        }),
      });
      await mutate();
      setOfferListing(null);
      pushToast({
        title: "Purchase offer sent",
        description: `Farmer ${offerListing.farmerName} has been notified.`,
        tone: "success",
      });
    } catch (err) {
      pushToast({
        title: "Could not send offer",
        description: err instanceof Error ? err.message : "Validation error.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        variant="photo"
        title="Harvest Marketplace"
        description="Browse active farmer harvest listings, compare against wholesale market benchmarks, and submit purchase offers."
      />

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
            <Input
              aria-label="Search crop or district"
              placeholder="Search crop (Carrot, Beans, Paddy...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="sm:col-span-3">
            <Select
              aria-label="Filter by district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="sm:col-span-3">
            <Select
              aria-label="Filter by grade"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
            >
              <option value="ALL">All Grades</option>
              <option value="Grade A (Export / Supermarket)">Grade A</option>
              <option value="Grade B (Standard Market)">Grade B</option>
              <option value="Grade C (Processing)">Grade C</option>
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load listings"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No matching harvest listings"
          description="Try clearing filters or publish a buyer procurement requirement so farmers can bid."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {listings.map((item) => (
            <Card key={item._id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-base text-slate-900">{item.cropName}</h2>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                        <span>
                          {item.farmName} ({item.districtName})
                        </span>
                      </p>
                    </div>
                  </div>
                  <StatusPill status={item.status} />
                </div>

                <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-xs text-slate-500 block">Asking Price</span>
                    <span className="font-bold text-lg text-slate-900">
                      Rs. {item.askingPricePerKg}/kg
                    </span>
                  </div>
                  {item.referenceWholesaleLKR !== null && (
                    <div className="text-right">
                      <span className="text-2xs text-slate-500 block">Ref. Wholesale</span>
                      <span className="text-xs font-semibold text-slate-700">
                        Rs. {item.referenceWholesaleLKR}/kg
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                  <div>
                    <span className="text-slate-500 block">Available</span>
                    <span className="font-semibold text-emerald-700">{formatKg(item.remainingKg)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Harvest Date</span>
                    <span className="font-semibold text-slate-900">
                      {new Date(item.expectedDate).toLocaleDateString("en-LK")}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span>{item.grade}</span>
                  {item.farmerPhone && (
                    <a
                      href={`tel:${item.farmerPhone}`}
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900"
                    >
                      <Phone className="w-3 h-3" aria-hidden="true" />
                      <span>{item.farmerName}</span>
                    </a>
                  )}
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => openOffer(item)}
                leftIcon={<ShoppingCart className="w-4 h-4" aria-hidden="true" />}
              >
                Send Purchase Offer
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(offerListing)}
        onClose={() => setOfferListing(null)}
        title={offerListing ? `Send Offer — ${offerListing.cropName}` : ""}
        description={
          offerListing
            ? `${offerListing.farmerName} · Available ${formatKg(offerListing.remainingKg)}`
            : undefined
        }
      >
        <form onSubmit={handleSendOffer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Quantity (kg)" htmlFor="bo-qty" required>
              <Input
                id="bo-qty"
                type="number"
                min="1"
                max={offerListing?.remainingKg}
                value={offerQty}
                onChange={(e) => setOfferQty(e.target.value)}
              />
            </Field>

            <Field label="Offer Price (Rs/kg)" htmlFor="bo-price" required>
              <Input
                id="bo-price"
                type="number"
                min="1"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Terms / Collection Notes (Optional)" htmlFor="bo-msg">
            <Textarea
              id="bo-msg"
              rows={2}
              value={offerMsg}
              onChange={(e) => setOfferMsg(e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOfferListing(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
