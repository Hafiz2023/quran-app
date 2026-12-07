"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Layers, Plus } from "lucide-react";
import { PLAN_CADENCES, type PlanCadence } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { StudentRecord } from "@/lib/services/studentService";
import type { StudentSubscriptionRecord, SubscriptionPlanRecord } from "@/lib/services/subscriptionService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { StatusChip } from "@/components/admin/StatusChip";

export default function AdminPlansPage() {
    const [plans, setPlans] = useState<SubscriptionPlanRecord[]>([]);
    const [subscriptions, setSubscriptions] = useState<StudentSubscriptionRecord[]>([]);
    const [students, setStudents] = useState<StudentRecord[]>([]);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [newPlan, setNewPlan] = useState({
        name: "",
        cadence: "Monthly" as PlanCadence,
        price: 75,
        creditsIncluded: 8,
        classesPerWeek: 2,
        sessionDurationMinutes: 45,
        description: "",
    });

    const loadAll = useCallback(async () => {
        const [pRes, sRes, stRes] = await Promise.all([
            fetchWithTimeout("/api/plans?all=1"),
            fetchWithTimeout("/api/subscriptions"),
            fetchWithTimeout("/api/students"),
        ]);
        if (pRes.ok) {
            const pj = await pRes.json();
            setPlans(pj.plans ?? []);
        }
        if (sRes.ok) {
            const sj = await sRes.json();
            setSubscriptions(sj.subscriptions ?? []);
        }
        if (stRes.ok) {
            const stj = await stRes.json();
            setStudents(Array.isArray(stj) ? stj : []);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadAll();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadAll]);

    const handleCreatePlan = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setFeedback(null);
        const res = await fetchWithTimeout("/api/plans", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newPlan),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
            setError(json?.error ?? "Failed to create plan.");
            return;
        }
        setNewPlan({
            name: "",
            cadence: "Monthly",
            price: 75,
            creditsIncluded: 8,
            classesPerWeek: 2,
            sessionDurationMinutes: 45,
            description: "",
        });
        setFeedback(`Subscription plan "${json.plan.name}" created.`);
        await loadAll();
    };

    const togglePlanActive = async (plan: SubscriptionPlanRecord) => {
        await fetchWithTimeout("/api/plans", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: plan.id, isActive: !plan.isActive }),
        });
        await loadAll();
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Layers className="text-emerald-600" /> Subscription Plans, Credits &amp; Student Progress
                </h1>
                <p className="text-sm text-slate-500">
                    Manage Weekly, Monthly, and Yearly plans and monitor every student&apos;s weekly class count, remaining credits, and progress.
                </p>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                <form
                    onSubmit={handleCreatePlan}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                >
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <Plus size={18} className="text-emerald-600" /> Create Subscription Plan
                    </h2>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Plan Name</label>
                        <input
                            required
                            type="text"
                            value={newPlan.name}
                            onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                            placeholder="e.g. Monthly Tajweed Pro"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Cadence</label>
                            <select
                                value={newPlan.cadence}
                                onChange={(e) => setNewPlan({ ...newPlan, cadence: e.target.value as PlanCadence })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            >
                                {PLAN_CADENCES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Price ($)</label>
                            <input
                                type="number"
                                min={1}
                                value={newPlan.price}
                                onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Credits</label>
                            <input
                                type="number"
                                min={1}
                                value={newPlan.creditsIncluded}
                                onChange={(e) => setNewPlan({ ...newPlan, creditsIncluded: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Classes/Wk</label>
                            <input
                                type="number"
                                min={1}
                                value={newPlan.classesPerWeek}
                                onChange={(e) => setNewPlan({ ...newPlan, classesPerWeek: Number(e.target.value) })}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Description</label>
                        <textarea
                            rows={2}
                            value={newPlan.description}
                            onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-sm font-bold cursor-pointer"
                    >
                        Save Plan
                    </button>
                </form>

                <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4 h-fit">
                    {plans.map((p) => (
                        <div
                            key={p.id}
                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2"
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                                    {p.cadence}
                                </span>
                                <StatusChip status={p.isActive ? "Active" : "Inactive"} />
                            </div>
                            <h3 className="font-bold text-lg">{p.name}</h3>
                            <div className="text-2xl font-extrabold">${p.price}</div>
                            <p className="text-xs text-slate-500">
                                {p.creditsIncluded} credits · {p.classesPerWeek}/week · {p.sessionDurationMinutes}m
                            </p>
                            <button
                                type="button"
                                onClick={() => void togglePlanActive(p)}
                                className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                            >
                                {p.isActive ? "Deactivate" : "Activate"}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Student Weekly Count, Remaining Credits & Subscription Monitor */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="text-lg font-bold">Student Credits, Weekly Class Count &amp; Progress</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-4 pl-6 pr-4">Student</th>
                                <th className="py-4 px-4">Course &amp; Level</th>
                                <th className="py-4 px-4 text-right">Weekly Classes</th>
                                <th className="py-4 px-4 text-right">Remaining Credits</th>
                                <th className="py-4 px-4">Progress</th>
                                <th className="py-4 pl-4 pr-6">Active Subscription</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {students.map((st) => {
                                const sub = subscriptions.find(
                                    (s) => s.studentEmail.toLowerCase() === st.email.toLowerCase() && s.status === "Active"
                                );
                                return (
                                    <tr key={st.id} className="hover:bg-emerald-50/35 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="py-4 pl-6 pr-4">
                                            <div className="font-bold text-slate-900 dark:text-white">{st.name}</div>
                                            <div className="text-xs text-slate-500">{st.email}</div>
                                        </td>
                                        <td className="py-4 px-4 text-xs">
                                            <div className="font-semibold">{st.course}</div>
                                            <div className="text-slate-500">{st.learningLevel ?? "Beginner"}</div>
                                        </td>
                                        <td className="py-4 px-4 text-right font-bold tabular-nums">{st.weeklyClassCount}/wk</td>
                                        <td className="py-4 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                            {sub ? sub.remainingCredits : st.remainingCredits}
                                        </td>
                                        <td className="py-3.5 px-4 text-xs">
                                            <span className="font-bold">{st.progressPercent ?? 15}%</span> · {st.progress}
                                        </td>
                                        <td className="py-3.5 pl-4 pr-6 text-xs">
                                            {sub ? (
                                                <div>
                                                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                                                        {sub.planName}
                                                    </div>
                                                    <div className="text-slate-500">
                                                        Expires {formatAbbreviatedDate(sub.expiresAt)}
                                                    </div>
                                                </div>
                                            ) : (
                                                <StatusChip status={st.feeStatus} />
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
