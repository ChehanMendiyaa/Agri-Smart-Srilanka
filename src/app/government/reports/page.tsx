"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { Send } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Field,
  Input,
  Textarea,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";

interface DirectiveItem {
  _id: string;
  authorName: string;
  title: string;
  body: string;
  targetDistricts: string[];
  targetRoles: string[];
  validUntil: string;
  createdAt: string;
}

export default function GovernmentReportsPage() {
  const { pushToast } = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [districtsInput, setDistrictsInput] = useState("");
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<{ directives: DirectiveItem[] }>(
    "/api/directives",
    swrFetcher
  );

  const directives = data?.directives || [];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      pushToast({ title: "Enter both directive title and advisory message.", tone: "warning" });
      return;
    }

    setSubmitting(true);
    try {
      const targetDistricts = districtsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await apiFetch<{ recipientCount: number }>("/api/directives", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          targetDistricts,
          targetRoles: ["farmer"],
          validUntil,
        }),
      });
      await mutate();
      setTitle("");
      setBody("");
      setDistrictsInput("");
      pushToast({
        title: "Directive published",
        description: `Dispatched notification to ${res.recipientCount} farmer account(s).`,
        tone: "success",
      });
    } catch (err) {
      pushToast({
        title: "Publish failed",
        description: err instanceof Error ? err.message : "Could not publish directive.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Official Directives"
        description="Persist ministerial advisories in MongoDB and fan out alerts to targeted farmer districts."
      />

      <Card className="space-y-4">
        <h2 className="font-semibold text-base text-slate-900">Issue New Farmer Directive</h2>

        <form onSubmit={handlePublish} className="space-y-3">
          <Field label="Directive Title" htmlFor="dir-title" required>
            <Input
              id="dir-title"
              placeholder="e.g. Late Blight Preventive Spraying Advisory"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field label="Advisory Message" htmlFor="dir-body" required>
            <Textarea
              id="dir-body"
              rows={3}
              placeholder="Provide actionable DOA guidance and Agrarian Service Centre instructions..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field
              label="Target Districts (comma-separated, leave blank for all)"
              htmlFor="dir-districts"
            >
              <Input
                id="dir-districts"
                placeholder="e.g. Nuwara Eliya, Badulla"
                value={districtsInput}
                onChange={(e) => setDistrictsInput(e.target.value)}
              />
            </Field>

            <Field label="Valid Until" htmlFor="dir-valid" required>
              <Input
                id="dir-valid"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </Field>
          </div>

          <div className="pt-1 flex justify-end">
            <Button
              type="submit"
              loading={submitting}
              leftIcon={<Send className="w-4 h-4" aria-hidden="true" />}
            >
              Publish & Notify Farmers
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold text-base text-slate-900">
          Published Directives ({directives.length})
        </h2>

        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : error ? (
          <ErrorState
            title="Unable to load directives"
            message={error.message}
            onRetry={() => mutate()}
          />
        ) : directives.length === 0 ? (
          <EmptyState
            title="No directives published yet"
            description="Published directives appear here and notify targeted farmers."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {directives.map((d) => (
              <div key={d._id} className="py-3.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-sm text-slate-900">{d.title}</div>
                  <StatusPill status={`Roles: ${d.targetRoles.join(", ")}`} tone="info" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{d.body}</p>
                <div className="text-xs text-slate-500">
                  By {d.authorName} · Target:{" "}
                  {d.targetDistricts.length > 0 ? d.targetDistricts.join(", ") : "All 25 Districts"} ·{" "}
                  {new Date(d.createdAt).toLocaleDateString("en-LK")}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
