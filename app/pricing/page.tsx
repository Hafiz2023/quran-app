"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Pricing from "@/components/Pricing";
import { HelpCircle } from "lucide-react";

export default function PricingPage() {
    return (
        <main className="min-h-screen bg-white">
            <Navbar />
            <PageHeader
                title="Plans & Pricing"
                description="Affordable, transparent pricing. No hidden fees. Cancel anytime."
                backgroundImage="https://images.unsplash.com/photo-1554629947-334ff61d85dc?q=80&w=2000"
            />

            {/* Pricing Component */}
            <div className="-mt-10 relative z-10">
                <Pricing />
            </div>

            <section className="py-20 bg-white">
                <div className="max-w-3xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
                    <div className="divide-y divide-gray-100">
                        {[
                            { q: "Can I change my plan later?", a: "Yes, you can upgrade or downgrade your plan at any time from your dashboard. Changes take effect immediately." },
                            { q: "Is there a long-term contract?", a: "No, all our plans are month-to-month. You can cancel your subscription at any time without penalty." },
                            { q: "What methods of payment do you accept?", a: "We accept all major credit cards (Visa, Mastercard, Amex) and PayPal." },
                            { q: "Do you offer family discounts?", a: "Yes, we offer a 10% discount for additional family members. Contact support to set this up." },
                        ].map((item, i) => (
                            <div key={i} className="py-6">
                                <h4 className="flex items-center gap-3 text-lg font-bold text-gray-900 mb-2 cursor-pointer hover:text-emerald-600 transition-colors">
                                    <HelpCircle size={20} className="text-emerald-500" />
                                    {item.q}
                                </h4>
                                <p className="text-gray-600 pl-8">{item.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
