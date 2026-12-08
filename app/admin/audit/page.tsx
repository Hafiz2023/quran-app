"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Database, Download, RefreshCw, ShieldCheck, Upload } from "lucide-react";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { AuditLogRecord, ErrorLogRecord } from "@/lib/services/auditService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

interface SupabaseHealthState {
    connected: boolean;
    tablesReady: boolean;
    storageMode: "postgres" | "json-fallback";
    message: string;
    counts?: Record<string, number>;
}

export default function AdminAuditPage() {
    const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
    const [errorLogs, setErrorLogs] = useState<ErrorLogRecord[]>([]);
    const [supabaseHealth, setSupabaseHealth] = useState<SupabaseHealthState | null>(null);
    const [syncing, setSyncing] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadLogs = useCallback(async () => {
        const [auditRes, healthRes] = await Promise.all([
            fetchWithTimeout("/api/admin/audit"),
            fetchWithTimeout("/api/health/supabase"),
        ]);
        if (auditRes.ok) {
            const json = await auditRes.json();
            setAuditLogs(json.auditLogs ?? []);
            setErrorLogs(json.errorLogs ?? []);
        }
        if (healthRes.ok) {
            const healthJson = (await healthRes.json()) as SupabaseHealthState;
            setSupabaseHealth(healthJson);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadLogs();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadLogs]);

    const handleRestoreSnapshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setError(null);
        setFeedback(null);
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const res = await fetchWithTimeout("/api/admin/backup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parsed),
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Restore failed.");
                return;
            }
            setFeedback(`Restored ${json.restoredFiles?.length ?? 0} data collection(s) from backup.`);
            await loadLogs();
        } catch {
            setError("Invalid JSON backup snapshot file.");
        }
    };

    const handleSyncToDatabase = async () => {
        setError(null);
        setFeedback(null);
        setSyncing(true);
        try {
            const res = await fetchWithTimeout("/api/admin/supabase-sync", {
                method: "POST",
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to sync data to PostgreSQL.");
                return;
            }
            setFeedback(`Synced ${json.synced?.length ?? 0} collection(s) to PostgreSQL.`);
            await loadLogs();
        } catch {
            setError("Network error while syncing to PostgreSQL.");
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <ShieldCheck className="text-emerald-600" /> Security Audit Logs, Error Logs &amp; Backup Recovery
                    </h1>
                    <p className="text-sm text-slate-500">
                        Inspect every administrative/system mutation and export or restore full database snapshots.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <a
                        href="/api/admin/backup"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold"
                    >
                        <Download size={15} /> Download Full Backup (JSON)
                    </a>
                    <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold cursor-pointer">
                        <Upload size={15} /> Restore Snapshot
                        <input type="file" accept="application/json,.json" onChange={handleRestoreSnapshot} className="hidden" />
                    </label>
                </div>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            {supabaseHealth && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 font-bold text-sm">
                            <Database size={16} className={supabaseHealth.tablesReady ? "text-emerald-600" : "text-amber-500"} />
                            PostgreSQL Backend Storage:
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    supabaseHealth.storageMode === "postgres"
                                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                        : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                }`}
                            >
                                {supabaseHealth.storageMode === "postgres" ? "Active (Drizzle)" : "JSON Fallback"}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500">{supabaseHealth.message}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleSyncToDatabase}
                        disabled={syncing || !supabaseHealth.tablesReady}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 px-4 py-2 text-xs font-bold"
                    >
                        <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                        {syncing ? "Syncing..." : "Sync Local Data to PostgreSQL"}
                    </button>
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="font-bold">Audit Trail ({auditLogs.length})</h2>
                    </div>
                    <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-slate-100/80 dark:bg-slate-800 uppercase text-slate-600 dark:text-slate-300 sticky top-0">
                                <tr>
                                    <th className="py-3 pl-5 pr-3">Action</th>
                                    <th className="py-3 px-3">Actor</th>
                                    <th className="py-3 px-3">Entity</th>
                                    <th className="py-3 pl-3 pr-5">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {auditLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-slate-500">No audit logs recorded yet.</td>
                                    </tr>
                                ) : (
                                    auditLogs.map((a) => (
                                        <tr key={a.id}>
                                            <td className="py-3 pl-5 pr-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                                {a.action}
                                            </td>
                                            <td className="py-3 px-3">
                                                {a.actorEmail} ({a.actorRole})
                                            </td>
                                            <td className="py-3 px-3">
                                                {a.entityType} {a.entityId ? `#${a.entityId}` : ""}
                                            </td>
                                            <td className="py-3 pl-3 pr-5 text-slate-500 whitespace-nowrap">
                                                {formatAbbreviatedDate(a.createdAt)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 h-fit">
                    <h2 className="font-bold">System Error Logs ({errorLogs.length})</h2>
                    {errorLogs.length === 0 ? (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
                            No runtime API errors recorded.
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {errorLogs.map((e) => (
                                <div key={e.id} className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs">
                                    <div className="font-bold text-rose-700">{e.route}</div>
                                    <div className="text-slate-700 dark:text-slate-300 mt-0.5">{e.message}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
