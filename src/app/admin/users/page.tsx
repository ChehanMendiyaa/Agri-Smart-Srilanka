"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { Plus, KeyRound, MailPlus, Copy } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import {
  Button,
  PageHeader,
  StatusPill,
  Modal,
  Field,
  Input,
  Select,
  DataTable,
  Skeleton,
  ErrorState,
  useToast,
  type ColumnDef,
} from "@/components/ui";

interface UserRow {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: "farmer" | "government" | "buyer" | "admin";
  district?: string;
  organization?: string;
  active: boolean;
}

export default function AdminUsersPage() {
  const { pushToast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: "", role: "government" });
  const [issuedInvite, setIssuedInvite] = useState<{
    email: string;
    role: string;
    invitationCode: string;
    expiresAt: string;
  } | null>(null);
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "farmer",
    district: "Nuwara Eliya",
    password: "",
  });

  const { data, error, isLoading, mutate } = useSWR<{ users: UserRow[] }>(
    "/api/admin/users",
    swrFetcher
  );

  const users = data?.users || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(form),
      });
      await mutate();
      setShowCreate(false);
      setForm({ name: "", email: "", phone: "", role: "farmer", district: "Nuwara Eliya", password: "" });
      pushToast({ title: "User created and audit logged.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Create user failed",
        description: err instanceof Error ? err.message : "Validation error.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (u: UserRow) => {
    try {
      await apiFetch("/api/admin/users", {
        method: "PATCH",
        body: JSON.stringify({ userId: u.id, active: !u.active }),
      });
      await mutate();
      pushToast({
        title: `${u.email} ${!u.active ? "activated" : "deactivated"}.`,
        tone: "info",
      });
    } catch (err) {
      pushToast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Could not toggle user.",
        tone: "danger",
      });
    }
  };

  const handleRoleChange = async (userId: string, role: UserRow["role"]) => {
    try {
      await apiFetch("/api/admin/users", {
        method: "PATCH",
        body: JSON.stringify({ userId, role }),
      });
      await mutate();
      pushToast({ title: `Updated role to ${role}.`, tone: "success" });
    } catch (err) {
      pushToast({
        title: "Role change failed",
        description: err instanceof Error ? err.message : "Error changing role.",
        tone: "danger",
      });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/admin/users", {
        method: "PATCH",
        body: JSON.stringify({ userId: resetTarget.id, newPassword }),
      });
      setResetTarget(null);
      setNewPassword("");
      pushToast({ title: "Password updated and audit logged.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Password reset failed",
        description: err instanceof Error ? err.message : "Minimum 8 characters required.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const invitation = await apiFetch<{
        email: string;
        role: string;
        invitationCode: string;
        expiresAt: string;
      }>("/api/admin/invitations", {
        method: "POST",
        body: JSON.stringify(inviteForm),
      });
      setShowInvite(false);
      setIssuedInvite(invitation);
      setInviteForm({ email: "", role: "government" });
      pushToast({ title: "Invitation created.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Invitation failed",
        description: err instanceof Error ? err.message : "Could not create invitation.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnDef<UserRow>[] = [
    {
      key: "name",
      header: "User",
      render: (u) => (
        <div>
          <div className="font-medium text-slate-900">{u.name}</div>
          <div className="text-2xs text-slate-500">
            {u.email} · {u.phone}
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (u) => (
        <Select
          aria-label={`Role for ${u.email}`}
          value={u.role}
          onChange={(e) => handleRoleChange(u.id, e.target.value as UserRow["role"])}
          className="h-8 text-xs"
        >
          <option value="farmer">farmer</option>
          <option value="buyer">buyer</option>
        </Select>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <StatusPill
          status={u.active ? "Active" : "Deactivated"}
          tone={u.active ? "success" : "danger"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (u) => (
        <div className="flex justify-end gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setResetTarget(u);
              setNewPassword("");
            }}
            title="Reset password"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleToggleActive(u)}>
            {u.active ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Role Permissions"
        description="Create accounts, manage roles, deactivate access, and audit password resets."
        actions={
          <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => setShowInvite(true)}
            leftIcon={<MailPlus className="w-4 h-4" aria-hidden="true" />}
          >
            Invite Officer/Admin
          </Button>
          <Button
            onClick={() => setShowCreate(true)}
            leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Create User
          </Button>
          </div>
        }
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Unable to load users" message={error.message} onRetry={() => mutate()} />
      ) : (
        <DataTable<UserRow> data={users} columns={columns} rowKey={(u) => u.id} />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New User">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Field label="Full Name" htmlFor="au-name" required>
            <Input
              id="au-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Email" htmlFor="au-email" required>
            <Input
              id="au-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" htmlFor="au-phone" required>
              <Input
                id="au-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Role" htmlFor="au-role" required>
              <Select
                id="au-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="farmer">farmer</option>
                <option value="government">government</option>
                <option value="buyer">buyer</option>
                <option value="admin">admin</option>
              </Select>
            </Field>
          </div>
          <Field label="Password (min 8 characters; max 72 UTF-8 bytes)" htmlFor="au-pw" required>
            <Input
              id="au-pw"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={resetTarget ? `Reset Password — ${resetTarget.email}` : ""}
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Field label="New Password (min 8 chars)" htmlFor="rp-pw" required>
            <Input
              id="rp-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite Government Officer or Admin">
        <form onSubmit={handleCreateInvite} className="space-y-4">
          <Field label="Email address" htmlFor="invite-email" required>
            <Input
              id="invite-email"
              type="email"
              autoComplete="email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              required
            />
          </Field>
          <Field label="Role" htmlFor="invite-role" required>
            <Select
              id="invite-role"
              value={inviteForm.role}
              onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
            >
              <option value="government">Government officer</option>
              <option value="admin">Administrator</option>
            </Select>
          </Field>
          <p className="text-xs text-slate-600">The invitation is bound to this email and expires in 72 hours.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setShowInvite(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>Create Invitation</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(issuedInvite)}
        onClose={() => setIssuedInvite(null)}
        title="Invitation Created"
      >
        {issuedInvite && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">
              Share this one-time code with <strong>{issuedInvite.email}</strong>. It will not be shown again and expires {new Date(issuedInvite.expiresAt).toLocaleString()}.
            </p>
            <code className="block break-all rounded-lg bg-slate-100 p-3 text-xs text-slate-900">
              {issuedInvite.invitationCode}
            </code>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                leftIcon={<Copy className="w-4 h-4" aria-hidden="true" />}
                onClick={() => navigator.clipboard.writeText(issuedInvite.invitationCode)}
              >
                Copy code
              </Button>
              <Button type="button" onClick={() => setIssuedInvite(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
