"use client";

import { useState } from "react";
import { Database, Save, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useAdminStore } from "@/components/admin/admin-store";
import { FormAlert, FormField } from "@/components/forms";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import type { AdminSettings } from "@/types/admin";

export function SettingsView({ dbConfigured }: { dbConfigured: boolean }) {
  const { settings, updateSettings } = useAdminStore();
  const [form, setForm] = useState<AdminSettings>(settings);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateSettings(form);
    setSavedMessage(
      "Settings updated for the current session. Connect MySQL to persist changes permanently."
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="System Settings"
        description="Configure institution identity, AI evaluation thresholds, moderation policies, and check database readiness."
        actions={
          <Button type="submit" size="sm">
            <Save className="h-4 w-4" aria-hidden="true" />
            Save settings
          </Button>
        }
      />

      {savedMessage ? (
        <FormAlert variant="success" title="Settings saved">
          <p>{savedMessage}</p>
        </FormAlert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Institution Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Institution Profile</CardTitle>
              <CardDescription>
                Appears on evaluation headers, reports, and published transcripts.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="set-inst-name"
                label="Institution name"
                className="sm:col-span-2"
              >
                <Input
                  id="set-inst-name"
                  value={form.institutionName}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setForm((p) => ({ ...p, institutionName: e.target.value }));
                  }}
                />
              </FormField>
              <FormField id="set-inst-code" label="Institution code">
                <Input
                  id="set-inst-code"
                  value={form.institutionCode}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setForm((p) => ({ ...p, institutionCode: e.target.value }));
                  }}
                />
              </FormField>
              <FormField id="set-year" label="Academic year">
                <Input
                  id="set-year"
                  value={form.academicYear}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setForm((p) => ({ ...p, academicYear: e.target.value }));
                  }}
                />
              </FormField>
              <FormField
                id="set-email"
                label="Controller contact email"
                className="sm:col-span-2"
              >
                <Input
                  id="set-email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => {
                    setSavedMessage(null);
                    setForm((p) => ({ ...p, contactEmail: e.target.value }));
                  }}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* AI Evaluation & Moderation */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <CardTitle>AI Evaluation &amp; Moderation Policy</CardTitle>
              </div>
              <CardDescription>
                Control when automated handwriting scores are flagged for faculty review.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField
                  id="set-conf"
                  label="Confidence threshold (%)"
                  helperText="Below this triggers review."
                >
                  <Input
                    id="set-conf"
                    type="number"
                    min={50}
                    max={99}
                    value={form.aiConfidenceThreshold}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        aiConfidenceThreshold: Number(e.target.value) || 85,
                      }));
                    }}
                  />
                </FormField>
                <FormField
                  id="set-variance"
                  label="Variance alert (marks)"
                  helperText="Flag large AI/human deltas."
                >
                  <Input
                    id="set-variance"
                    type="number"
                    min={1}
                    max={30}
                    value={form.maxScoreVarianceAlert}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        maxScoreVarianceAlert: Number(e.target.value) || 5,
                      }));
                    }}
                  />
                </FormField>
                <FormField
                  id="set-pass"
                  label="Passing percentage (%)"
                  helperText="Minimum score to pass."
                >
                  <Input
                    id="set-pass"
                    type="number"
                    min={1}
                    max={100}
                    value={form.passingPercentage}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        passingPercentage: Number(e.target.value) || 40,
                      }));
                    }}
                  />
                </FormField>
              </div>

              <div className="divide-y divide-border rounded-md border border-border bg-background">
                <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Require teacher moderation
                    </p>
                    <p className="text-xs text-foreground-muted">
                      Faculty must verify AI scores before results enter approval.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.requireTeacherModeration}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        requireTeacherModeration: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Allow student re-evaluation requests
                    </p>
                    <p className="text-xs text-foreground-muted">
                      Permit students to submit formal review appeals after publication.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.allowStudentReevaluation}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        allowStudentReevaluation: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Auto-publish after approval
                    </p>
                    <p className="text-xs text-foreground-muted">
                      Release moderated marks immediately when approved by an admin.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.autoPublishAfterApproval}
                    onChange={(e) => {
                      setSavedMessage(null);
                      setForm((p) => ({
                        ...p,
                        autoPublishAfterApproval: e.target.checked,
                      }));
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column status cards */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database
                  className="h-4 w-4 text-foreground-secondary"
                  aria-hidden="true"
                />
                <CardTitle>Database Connectivity</CardTitle>
              </div>
              <CardDescription>MySQL environment status check.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-foreground-muted">Driver</span>
                <span className="font-mono font-medium text-foreground">
                  mysql2/promise
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-foreground-muted">Env status</span>
                <Badge variant={dbConfigured ? "success" : "warning"}>
                  {dbConfigured ? "Configured" : "Pending Setup"}
                </Badge>
              </div>
              <p className="border-t border-border pt-3 leading-5 text-foreground-muted">
                Copy <code className="font-mono text-[11px]">.env.example</code>{" "}
                to <code className="font-mono text-[11px]">.env.local</code> and
                configure <code className="font-mono text-[11px]">DB_*</code>{" "}
                variables to enable live persistence.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 text-success"
                  aria-hidden="true"
                />
                <CardTitle>Security Baseline</CardTitle>
              </div>
              <CardDescription>Active application safeguards.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-foreground-secondary">
              <p>&bull; HttpOnly HMAC-SHA256 signed session cookies</p>
              <p>&bull; Next.js 16 Proxy + server-side RBAC guards</p>
              <p>&bull; Strict X-Frame-Options and nosniff headers</p>
              <p>&bull; No hardcoded production credentials</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
