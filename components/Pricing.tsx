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
        <section className="py-16 sm:py-24 bg-slate-50" id="plans">
            <div className="max-w-7xl 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 sm:mb-16">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="mt-4 text-base sm:text-xl text-gray-600">
                        Choose a plan that fits your schedule and budget.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            className={`relative rounded-2xl bg-white p-7 sm:p-8 shadow-sm transition-all duration-300 hover:shadow-xl border flex flex-col ${plan.recommended ? "border-emerald-500 ring-2 ring-emerald-500 ring-opacity-20 md:-translate-y-4" : "border-gray-200"
                                }`}
                        >
                            {plan.recommended && (
                                <div className="absolute top-0 right-4 sm:right-0 -translate-y-1/2 sm:translate-x-1/4">
                                    <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wide">
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-4xl font-extrabold text-gray-900">${plan.price}</span>
                                <span className="text-gray-500 ml-1">{plan.period}</span>
                            </div>
                            <p className="text-sm font-medium text-emerald-600 bg-emerald-50 inline-block self-start px-3 py-1 rounded-lg mb-6">
                                {plan.hours} of learning
                            </p>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start">
                                        <Check className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0" />
                                        <span className="text-gray-600 text-sm">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href={`/book-trial?plan=${plan.name.toLowerCase()}`}
                                className={`w-full py-3 rounded-xl font-bold transition-colors text-center block ${plan.recommended
                                        ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200"
                                        : "bg-gray-50 text-gray-900 hover:bg-gray-100 border border-gray-200"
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
