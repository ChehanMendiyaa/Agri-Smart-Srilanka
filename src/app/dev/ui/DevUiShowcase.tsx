"use client";

import React, { useState } from "react";
import { Sprout, Plus, Trash2, Check } from "lucide-react";
import {
  Button,
  Card,
  StatCard,
  PageHeader,
  Badge,
  StatusPill,
  Field,
  Input,
  Select,
  Textarea,
  Checkbox,
  Tabs,
  Modal,
  Drawer,
  ConfirmDialog,
  useToast,
  EmptyState,
  ErrorState,
  Skeleton,
  DataTable,
  Pagination,
  ChartCard,
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  LanguageSwitcher,
  NotificationBell,
} from "@/components/ui";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_CHART_DATA = [
  { crop: "Paddy", demandMT: 195, supplyMT: 210 },
  { crop: "Carrot", demandMT: 16, supplyMT: 21.5 },
  { crop: "Beans", demandMT: 14.5, supplyMT: 8.9 },
];

const SAMPLE_TABLE_DATA = [
  { id: "1", crop: "Carrot (New Kuroda)", market: "Dambulla DEC", price: "Rs. 180/kg", status: "Oversupply Risk" },
  { id: "2", crop: "Pole Beans", market: "Keppetipola DEC", price: "Rs. 420/kg", status: "Shortage" },
  { id: "3", crop: "Paddy (Bg 352)", market: "Thambuththegama", price: "Rs. 120/kg", status: "Balanced" },
];

export function DevUiShowcase() {
  const { language } = useLanguage();
  const { pushToast } = useToast();
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [checked, setChecked] = useState(true);

  return (
    <div className="min-h-screen bg-surface-muted p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <PageHeader
          title="AgriSmart UI Primitives (/dev/ui)"
          description="Development-only design system verification page across English, Sinhala (සිංහල), and Tamil (தமிழ்)."
          badge={<Badge tone="accent">Dev Only · Phase 2</Badge>}
          actions={
            <div className="flex items-center gap-2">
              <NotificationBell unreadCount={5} onClick={() => pushToast({ title: "5 unread alerts", tone: "info" })} />
              <LanguageSwitcher />
            </div>
          }
        />

        <Card className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Trilingual Typography (Inter + Noto Sans Sinhala + Noto Sans Tamil)
          </h2>
          <p className="text-xs text-slate-600">Active html lang: {language}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-sm">
            <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
              <span className="text-xs font-semibold text-slate-600 block mb-1">English</span>
              <p>Empowering Sri Lankan agriculture with location-based crop intelligence.</p>
            </div>
            <div className="p-3 rounded-md bg-slate-50 border border-slate-200 leading-relaxed">
              <span className="text-xs font-semibold text-slate-600 block mb-1">සිංහල (Sinhala)</span>
              <p>කෘතිම බුද්ධියෙන් ශ්‍රී ලාංකේය ගොවිබිම් සවිබල ගන්වමු. නුවරඑළිය සහ අනුරාධපුරය.</p>
            </div>
            <div className="p-3 rounded-md bg-slate-50 border border-slate-200 leading-relaxed">
              <span className="text-xs font-semibold text-slate-600 block mb-1">தமிழ் (Tamil)</span>
              <p>செயற்கை நுண்ணறிவால் இலங்கை விவசாயத்தை வலுப்படுத்துவோம். நுவரெலியா மற்றும் அனுராதபுரம்.</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Registered Farms"
            value="188,400"
            icon={<Sprout className="w-4 h-4" />}
            trend={{ label: "+3.8% this season", tone: "success" }}
            hint="25 districts"
          />
          <StatCard
            label="Potential Shortages"
            value="3 Crops"
            trend={{ label: "Beans, Onion, Chilli", tone: "warning" }}
          />
          <StatCard
            label="Oversupply Risk"
            value="3 Crops"
            trend={{ label: "Carrot, Tomato, Cabbage", tone: "danger" }}
          />
          <StatCard
            label="Active Climate Alerts"
            value="4 Districts"
            trend={{ label: "Met Dept Watch", tone: "neutral" }}
          />
        </div>

        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Buttons, Badges & Tabs</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>Primary</Button>
            <Button variant="accent">Accent</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" leftIcon={<Trash2 className="w-4 h-4" />}>Danger</Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status="Highly Suitable" />
            <StatusPill status="Balanced" />
            <StatusPill status="Shortage" />
            <StatusPill status="Oversupply Risk" />
            <StatusPill status="Critical Alert" />
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { id: "all", label: "All", count: 14 },
              { id: "maha", label: "Maha Season", count: 9 },
              { id: "yala", label: "Yala Season", count: 5 },
            ]}
          />
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Form Fields & Validation States</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Farm Name" htmlFor="dev-farm" hint="Registered name in Agrarian Services" required>
              <Input
                id="dev-farm"
                placeholder="Pidurutalagala Highland Farm"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
              />
            </Field>
            <Field label="District" htmlFor="dev-dist" error="Please select a valid district">
              <Select id="dev-dist" hasError defaultValue="">
                <option value="" disabled>Choose district...</option>
                <option value="nuwara-eliya">Nuwara Eliya</option>
                <option value="anuradhapura">Anuradhapura</option>
              </Select>
            </Field>
            <Field label="Field Notes" htmlFor="dev-notes">
              <Textarea id="dev-notes" rows={2} placeholder="Soil observations..." />
            </Field>
          </div>
          <Checkbox
            label="Receive SMS & n8n weather alerts"
            hint="Notifies you before heavy monsoonal rain or oversupply gluts."
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Overlays & Notifications</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>Open ConfirmDialog</Button>
            <Button
              variant="primary"
              leftIcon={<Check className="w-4 h-4" />}
              onClick={() =>
                pushToast({
                  title: "Saved to MongoDB",
                  description: "Farm profile updated cleanly.",
                  tone: "success",
                })
              }
            >
              Trigger Toast
            </Button>
          </div>
        </Card>

        <div className="space-y-3">
          <DataTable
            caption="Sample Market Prices"
            data={SAMPLE_TABLE_DATA}
            rowKey={(r) => r.id}
            columns={[
              { key: "crop", header: "Crop", render: (r) => <span className="font-semibold text-slate-900">{r.crop}</span> },
              { key: "market", header: "Economic Centre", render: (r) => r.market },
              { key: "price", header: "Wholesale", render: (r) => r.price },
              { key: "status", header: "Status", render: (r) => <StatusPill status={r.status} /> },
            ]}
          />
          <Pagination page={page} totalPages={4} onPageChange={setPage} />
        </div>

        <ChartCard
          title="National Demand vs Supply (Thousand MT)"
          description="Shared Recharts palette and tooltip styling"
          accessibleSummary="Bar chart comparing demand and supply across Paddy, Carrot, and Beans."
          footer="Source: HARTI & DOA Demo Baseline (as of Nov 2026)"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SAMPLE_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="crop" stroke="#475569" fontSize={12} />
                <YAxis stroke="#475569" fontSize={12} unit="k MT" />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="demandMT" name="Demand (k MT)" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="supplyMT" name="Supply (k MT)" fill={CHART_COLORS.lime} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <EmptyState
            title="No harvest listings yet"
            description="Publish an upcoming harvest batch to connect with verified buyers."
            action={<Button size="sm">Publish Harvest</Button>}
          />
          <ErrorState
            message="Could not reach Open-Meteo weather endpoint."
            onRetry={() => pushToast({ title: "Retrying request...", tone: "info" })}
          />
          <Card className="space-y-3">
            <span className="text-xs font-medium text-slate-600 block">Skeleton Loading</span>
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Modal Dialog"
        description="Supports Esc to close and keyboard focus trapping."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Close</Button>
            <Button variant="primary" size="sm" onClick={() => setModalOpen(false)}>Save</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">Modal body content rendered with design tokens.</p>
      </Modal>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Sample Side Drawer">
        <p className="text-sm text-slate-600">Press Escape or click outside to close.</p>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          pushToast({ title: "Confirmed action", tone: "warning" });
        }}
        title="Delete Cultivation Plan?"
        message="This action removes the seasonal record from your farm profile."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
