"use client";

import Link from "next/link";
import { Check } from "lucide-react";

export default function Pricing() {
    const plans = [
        {
            name: "Basic",
            price: "30",
            period: "/month",
            hours: "4 hours",
            features: ["2 Classes per week", "30 mins per session", "Basic progress report", "Audio/Video Classroom"],
            recommended: false,
        },
        {
            name: "Standard",
            price: "50",
            period: "/month",
            hours: "8 hours",
            features: ["3 Classes per week", "45 mins per session", "Detailed progress report", "Parental Watch feature", "Replay recorded sessions"],
            recommended: true,
        },
        {
            name: "Premium",
            price: "90",
            period: "/month",
            hours: "12 hours",
            features: ["5 Classes per week", "60 mins per session", "Premium tutors only", "Priority support", "Offline access to materials"],
            recommended: false,
        },
    ];

    return (
        <section className="py-16 sm:py-24 bg-[#fdfbf7] dark:bg-[#07110d]" id="plans">
            <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 sm:mb-16">
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="mt-4 text-base sm:text-xl text-slate-600 dark:text-slate-400">
                        Choose a plan that fits your schedule and budget.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            className={`relative rounded-2xl bg-card text-card-foreground p-7 sm:p-8 shadow-sm qutor-card-hover border flex flex-col ${
                                plan.recommended
                                    ? "border-emerald-500 ring-2 ring-emerald-500/20 md:-translate-y-3"
                                    : "border-border"
                            }`}
                        >
                            {plan.recommended && (
                                <div className="absolute top-0 right-4 sm:right-6 -translate-y-1/2">
                                    <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wide">
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{plan.name}</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-extrabold text-slate-900 dark:text-white tabular-nums">${plan.price}</span>
                                <span className="text-slate-500 dark:text-slate-400 ml-1">{plan.period}</span>
                            </div>
                            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/70 dark:border-emerald-800 inline-block self-start px-3 py-1 rounded-lg mb-6">
                                {plan.hours} of learning
                            </p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start">
                                        <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3 flex-shrink-0" />
                                        <span className="text-slate-600 dark:text-slate-300 text-sm">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href={`/book-trial?plan=${plan.name.toLowerCase()}`}
                                className={`w-full py-3 min-h-[44px] rounded-xl font-bold transition-all active:scale-[0.98] text-center flex items-center justify-center ${
                                    plan.recommended
                                        ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-border"
                                }`}
                            >
                                Choose Plan
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
