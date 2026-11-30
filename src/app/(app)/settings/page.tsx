"use client";

import React, { useState } from "react";
import { Save, Shield } from "lucide-react";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { canManageUsers } from "@/lib/rbac";
import { UserRoleValues, type UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const currentUser = usePmsStore((s) => s.currentUser);
  const taxSettings = usePmsStore((s) => s.taxSettings);
  const properties = usePmsStore((s) => s.properties);
  const users = usePmsStore((s) => s.users);

  const updateTaxSettings = usePmsStore((s) => s.updateTaxSettings);
  const updateProperty = usePmsStore((s) => s.updateProperty);
  const updateUserRole = usePmsStore((s) => s.updateUserRole);

  const [taxName, setTaxName] = useState(taxSettings.name);
  const [taxRate, setTaxRate] = useState(String(taxSettings.rate));
  const [taxInclusive, setTaxInclusive] = useState(taxSettings.inclusive);
  const [serviceCharge, setServiceCharge] = useState(
    String(taxSettings.serviceChargeRate)
  );
  const [effectiveFrom, setEffectiveFrom] = useState(taxSettings.effectiveFrom);

  const isOwner = currentUser ? canManageUsers(currentUser.role) : false;

  const handleSaveTax = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateTaxSettings({
      name: taxName.trim() || "Sample tax",
      rate: Number(taxRate),
      inclusive: taxInclusive,
      serviceChargeRate: Number(serviceCharge),
      effectiveFrom,
    });
    toast({
      title: "Tax Settings Saved",
      description: res.message,
      type: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">
          Configure Sample tax rules, property details, and user roles.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tax Settings */}
        <form
          onSubmit={handleSaveTax}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Tax Settings (Sample tax)
          </h2>
          <p className="text-xs text-slate-500">
            Changes apply to new bookings only. Existing folios and issued
            invoices keep their original tax snapshot.
          </p>
          <Input
            label="Tax Label"
            value={taxName}
            onChange={(e) => setTaxName(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Tax Rate (%)"
              type="number"
              min={0}
              max={100}
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              required
            />
            <Input
              label="Service Charge (%)"
              type="number"
              min={0}
              max={100}
              value={serviceCharge}
              onChange={(e) => setServiceCharge(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Calculation Mode"
              value={taxInclusive ? "inclusive" : "exclusive"}
              onChange={(e) => setTaxInclusive(e.target.value === "inclusive")}
              options={[
                { value: "exclusive", label: "Exclusive (added to rate)" },
                { value: "inclusive", label: "Inclusive (extracted)" },
              ]}
            />
            <DatePicker
              label="Effective From"
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
            />
          </div>
          <Button type="submit">
            <Save className="h-4 w-4" />
            Save Tax Settings
          </Button>
        </form>

        {/* Property Details */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Property Details
          </h2>
          <div className="space-y-4">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs"
              >
                <div className="font-semibold text-slate-900">
                  {prop.name} ({prop.code})
                </div>
                <div className="mt-1 text-slate-600">{prop.address}</div>
                <div className="mt-0.5 text-slate-500">{prop.phone}</div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    updateProperty(prop);
                    toast({
                      title: "Property Verified",
                      description: `${prop.name} details saved.`,
                      type: "info",
                    });
                  }}
                >
                  Confirm Details
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Management (Owner Only) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#0E9AA7]" />
            <h2 className="text-sm font-semibold text-slate-900">
              Users & Roles
            </h2>
          </div>
          {!isOwner && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              Owner role required to edit users
            </span>
          )}
        </div>

        <div className="mt-4 divide-y divide-slate-100 text-sm">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <div className="font-medium text-slate-900">{u.name}</div>
                <div className="text-xs text-slate-500">{u.email}</div>
              </div>
              <div className="w-44">
                <Select
                  disabled={!isOwner}
                  value={u.role}
                  onChange={(e) => {
                    const res = updateUserRole(u.id, e.target.value as UserRole);
                    toast({
                      title: "Role Updated",
                      description: res.message,
                      type: "success",
                    });
                  }}
                  options={UserRoleValues.map((r) => ({ value: r, label: r }))}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
