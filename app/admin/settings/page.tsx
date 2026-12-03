"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, CreditCard, Globe, Save, Shield } from "lucide-react";
import { PAYMENT_GATEWAYS } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { PlatformSettings } from "@/lib/services/settingsService";

export default function SettingsPage() {
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            const res = await fetchWithTimeout("/api/admin/settings");
            if (res.ok) {
                const json = await res.json();
                setSettings(json.settings);
            }
        };
        void load();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!settings) return;
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetchWithTimeout("/api/admin/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });
            if (res.ok) {
                setFeedback("Platform settings & payment gateways saved successfully.");
            }
        } finally {
            setSaving(false);
        }
    };

    if (!settings) {
        return <div className="p-8 text-sm text-slate-500">Loading platform settings...</div>;
    }

    return (
        <form onSubmit={handleSave} className="max-w-5xl space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Platform, Policy &amp; Payment Gateway Settings</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Configure academy identity, booking cancellation windows, salary deduction policy, and JazzCash / EasyPaisa / Bank / Card gateways.
                    </p>
                </div>
                <button
                    type="submit"
                    disabled={saving}
                    className="bg-emerald-600 text-white px-6 py-2.5 min-h-[44px] rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-[0.98] flex items-center gap-2 text-sm cursor-pointer disabled:opacity-60 shadow-sm"
                >
                    <Save size={16} /> {saving ? "Saving..." : "Save All Settings"}
                </button>
            </div>

            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <Globe size={18} className="text-emerald-600" /> Academy Information
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Platform Name</label>
                        <input
                            type="text"
                            value={settings.platformName}
                            onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Support Email</label>
                        <input
                            type="email"
                            value={settings.supportEmail}
                            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Support Phone</label>
                        <input
                            type="text"
                            value={settings.supportPhone}
                            onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <Shield size={18} className="text-amber-600" /> Booking, Salary &amp; Upload Policies
                </div>
                <div className="grid sm:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Cancel Window (Hrs)</label>
                        <input
                            type="number"
                            min={1}
                            value={settings.cancellationWindowHours}
                            onChange={(e) => setSettings({ ...settings, cancellationWindowHours: Number(e.target.value) })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Reschedule Window (Hrs)</label>
                        <input
                            type="number"
                            min={1}
                            value={settings.rescheduleWindowHours}
                            onChange={(e) => setSettings({ ...settings, rescheduleWindowHours: Number(e.target.value) })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Absence Deduction ($)</label>
                        <input
                            type="number"
                            min={0}
                            value={settings.absenceDeductionDollars}
                            onChange={(e) => setSettings({ ...settings, absenceDeductionDollars: Number(e.target.value) })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Max PDF Size (MB)</label>
                        <input
                            type="number"
                            min={1}
                            value={settings.maxPdfUploadMb}
                            onChange={(e) => setSettings({ ...settings, maxPdfUploadMb: Number(e.target.value) })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <CreditCard size={18} className="text-emerald-600" /> Configurable Payment Gateways
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    {PAYMENT_GATEWAYS.map((gw) => {
                        const cfg = settings.gateways[gw];
                        return (
                            <div key={gw} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold">{gw}</span>
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={cfg.enabled}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    gateways: {
                                                        ...settings.gateways,
                                                        [gw]: { ...cfg, enabled: e.target.checked },
                                                    },
                                                })
                                            }
                                        />
                                        Enabled
                                    </label>
                                </div>
                                <input
                                    type="text"
                                    value={cfg.accountTitle}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            gateways: {
                                                ...settings.gateways,
                                                [gw]: { ...cfg, accountTitle: e.target.value },
                                            },
                                        })
                                    }
                                    placeholder="Account Title"
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                                />
                                <input
                                    type="text"
                                    value={cfg.accountNumber}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            gateways: {
                                                ...settings.gateways,
                                                [gw]: { ...cfg, accountNumber: e.target.value },
                                            },
                                        })
                                    }
                                    placeholder="Account / IBAN / Mobile Number"
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                                />
                                <input
                                    type="text"
                                    value={cfg.instructions}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            gateways: {
                                                ...settings.gateways,
                                                [gw]: { ...cfg, instructions: e.target.value },
                                            },
                                        })
                                    }
                                    placeholder="Checkout instructions"
                                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs"
                                />
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 font-bold text-lg">
                    <Bell size={18} className="text-amber-600" /> Admin Notification Preferences
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.notifyNewStudent}
                        onChange={(e) => setSettings({ ...settings, notifyNewStudent: e.target.checked })}
                    />
                    Notify on new student registration
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                        type="checkbox"
                        checked={settings.notifyTutorApplication}
                        onChange={(e) => setSettings({ ...settings, notifyTutorApplication: e.target.checked })}
                    />
                    Notify on new tutor application
                </label>
            </div>
        </form>
    );
}
