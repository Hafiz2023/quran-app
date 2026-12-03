"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Check, HelpCircle, Shield, Star, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PLAN_CADENCES, type PlanCadence } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { SubscriptionPlanRecord } from "@/lib/services/subscriptionService";

export default function PlansPage() {
    const [plans, setPlans] = useState<SubscriptionPlanRecord[]>([]);
    const [cadenceFilter, setCadenceFilter] = useState<"All" | PlanCadence>("All");
    const [currency, setCurrency] = useState<"USD" | "GBP" | "EUR">("USD");
    const [loading, setLoading] = useState(true);

    const currencies = {
        USD: { symbol: "$", rate: 1 },
        GBP: { symbol: "£", rate: 0.79 },
        EUR: { symbol: "€", rate: 0.92 },
    };

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetchWithTimeout("/api/plans");
                if (res.ok) {
                    const data = await res.json();
                    setPlans(Array.isArray(data.plans) ? data.plans : []);
                }
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, []);

    const visiblePlans = useMemo(() => {
        if (cadenceFilter === "All") return plans;
        return plans.filter((p) => p.cadence === cadenceFilter);
    }, [plans, cadenceFilter]);

    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
            <Navbar />
            <PageHeader
                title="Weekly, Monthly & Yearly Plans"
                description="Choose a flexible subscription plan with protected class credits, smart tutor replacement, and Islamic PDF library access."
                backgroundImage="https://images.unsplash.com/photo-1554629947-334ff61d85dc?q=80&w=2000"
            />

            <section className="-mt-14 relative z-20 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                            {(["All", ...PLAN_CADENCES] as const).map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setCadenceFilter(c)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                                        cadenceFilter === c
                                            ? "bg-emerald-600 text-white shadow-sm"
                                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>

                        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                            {(["USD", "GBP", "EUR"] as const).map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setCurrency(c)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                                        currency === c
                                            ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                                            : "text-slate-500 dark:text-slate-400"
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {loading ? (
                        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
                            {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
                            {visiblePlans.map((plan) => {
                                const converted = Math.round(plan.price * currencies[currency].rate);
                                return (
                                    <div
                                        key={plan.id}
                                        className={`relative bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col ${
                                            plan.isPopular
                                                ? "border-emerald-500 shadow-lg"
                                                : "border-slate-200/70 dark:border-slate-800 shadow-sm"
                                        }`}
                                    >
                                        {plan.isPopular && (
                                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-md whitespace-nowrap">
                                                Most Popular
                                            </div>
                                        )}

                                        <div className="inline-block px-3 py-1 rounded-full text-xs font-bold self-start mb-4 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                            {plan.cadence} Plan
                                        </div>

                                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                                            {plan.name}
                                        </h3>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 min-h-[40px]">
                                            {plan.description}
                                        </p>

                                        <div className="mb-6">
                                            <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                                                {currencies[currency].symbol}
                                                {converted}
                                            </span>
                                            <span className="text-slate-500 font-medium">
                                                /{plan.cadence === "Weekly" ? "wk" : plan.cadence === "Monthly" ? "mo" : "yr"}
                                            </span>
                                        </div>

                                        <div className="space-y-3 mb-8 flex-1">
                                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200 font-bold border-b border-gray-100 dark:border-slate-800 pb-2 text-sm">
                                                <Star className="text-amber-500" size={18} fill="currentColor" />
                                                {plan.creditsIncluded} Class Credits Included
                                            </div>
                                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200 font-bold border-b border-gray-100 dark:border-slate-800 pb-2 text-sm">
                                                <Zap className="text-amber-500" size={18} fill="currentColor" />
                                                {plan.sessionDurationMinutes} mins per class
                                            </div>
                                            {plan.features.map((feature, j) => (
                                                <div key={j} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                                                    <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" strokeWidth={3} />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>

                                        <Link
                                            href={`/dashboard?tab=payments&plan=${encodeURIComponent(plan.id)}`}
                                            className={`w-full py-3 rounded-xl font-bold text-center transition-all ${
                                                plan.isPopular
                                                    ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"
                                                    : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-emerald-50 dark:hover:bg-slate-700"
                                            }`}
                                        >
                                            Subscribe &amp; Pay
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            <section className="bg-emerald-950 text-white py-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <Shield size={56} className="mx-auto text-amber-400 mb-5" />
                    <h2 className="text-3xl font-bold mb-4">Protected Credits &amp; Flexible Gateways</h2>
                    <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">
                        Pay securely via JazzCash, EasyPaisa, Bank Transfer, or Online Card. Paid class credits are always preserved if a tutor becomes unavailable.
                    </p>
                    <Link href="/book-trial" className="text-amber-400 font-bold hover:text-amber-300 underline">
                        Start with a Free Trial Session
                    </Link>
                </div>
            </section>

            <section className="py-20 bg-white dark:bg-slate-900">
                <div className="max-w-3xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Common Questions</h2>
                    <div className="space-y-6">
                        {[
                            { q: "Are weekly, monthly, and yearly plans available?", a: "Yes! Switch between Weekly Starter, Monthly Standard, Monthly Hifz Intensive, and Yearly Scholar anytime." },
                            { q: "What happens if my tutor is unavailable?", a: "Our smart replacement system matches another verified tutor at your exact level or lets you reschedule while preserving all paid credits." },
                            { q: "Which payment methods are supported?", a: "JazzCash, EasyPaisa, Bank Transfer, and Online Card checkout with instant receipts and verification." },
                        ].map((faq, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="bg-emerald-50 dark:bg-emerald-950 text-emerald-600 p-2 rounded-lg h-fit shrink-0">
                                    <HelpCircle size={22} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{faq.q}</h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
