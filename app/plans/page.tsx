"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Check, X, HelpCircle, Shield, Star, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function PlansPage() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly'>('monthly');
    const [currency, setCurrency] = useState<'USD' | 'GBP' | 'EUR'>('USD');

    const currencies = {
        USD: { symbol: '$', rate: 1 },
        GBP: { symbol: '£', rate: 0.79 },
        EUR: { symbol: '€', rate: 0.92 }
    };

    const getPrice = (basePrice: number) => {
        const value = basePrice * currencies[currency].rate;
        return billingCycle === 'monthly' ? Math.round(value) : Math.round(value * 3 * 0.9); // 10% discount for quarterly
    };

    const plans = [
        {
            name: "Basic",
            description: "Perfect for trying out online Quran learning.",
            basePrice: 40,
            classes: "4 Classes",
            duration: "30 Mins",
            features: [
                "1 Class per Week",
                "Qualified Tutors",
                "Basic Progress Report",
                "Flexible Scheduling",
                "Mobile App Access"
            ],
            msg: "Good for busy schedules",
            popular: false,
            color: "blue"
        },
        {
            name: "Standard",
            description: "The most recommended plan for steady progress.",
            basePrice: 75,
            classes: "8 Classes",
            duration: "30 Mins",
            features: [
                "2 Classes per Week",
                "Choice of Tutor",
                "Detailed Performance Analytics",
                "Recorded Lessons",
                "Certificate of Completion",
                "Use of Digital Whiteboard"
            ],
            msg: "Most Popular Choice",
            popular: true,
            color: "emerald"
        },
        {
            name: "Intensive",
            description: "Accelerate your learning with frequent practice.",
            basePrice: 110,
            classes: "12 Classes",
            duration: "45 Mins",
            features: [
                "3 Classes per Week",
                "Senior Ijazah Holders",
                "Premium Support 24/7",
                "Offline Materials Access",
                "Hifz Revision Tools",
                "Family Account (2 Students)"
            ],
            msg: "Best for Hifz Students",
            popular: false,
            color: "purple"
        },
        {
            name: "Family / Custom",
            description: "Tailored solutions for families or organizations.",
            basePrice: 180,
            classes: "20 Classes",
            duration: "45 Mins",
            features: [
                "5 Classes per Week",
                "Dedicated Program Manager",
                "Custom Curriculum",
                "Monthly Parent Meeting",
                "Multiple Student Profiles",
                "Priority Booking"
            ],
            msg: "Maximum Value",
            popular: false,
            color: "amber"
        }
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Simple, Transparent Pricing"
                description="Invest in your Akhirah. Choose a plan that fits your schedule and goals."
                backgroundImage="https://images.unsplash.com/photo-1554629947-334ff61d85dc?q=80&w=2000"
            />

            {/* Controls */}
            <section className="-mt-16 relative z-20 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl shadow-xl p-4 max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">

                        {/* Billing Toggle */}
                        <div className="flex items-center gap-4">
                            <span className={`text-sm font-bold ${billingCycle === 'monthly' ? 'text-slate-900' : 'text-slate-500'}`}>Monthly</span>
                            <button
                                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'quarterly' : 'monthly')}
                                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${billingCycle === 'quarterly' ? 'bg-emerald-500' : 'bg-slate-200'}`}
                            >
                                <div className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-300 ${billingCycle === 'quarterly' ? 'translate-x-6' : 'translate-x-0'}`}></div>
                            </button>
                            <span className={`text-sm font-bold ${billingCycle === 'quarterly' ? 'text-slate-900' : 'text-slate-500'}`}>
                                Quarterly <span className="text-emerald-500 text-xs">(Save 10%)</span>
                            </span>
                        </div>

                        {/* Currency Selector */}
                        <div className="flex bg-slate-100 rounded-lg p-1">
                            {['USD', 'GBP', 'EUR'].map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setCurrency(c as any)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${currency === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Plans */}
            <section className="pb-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
                        {plans.map((plan, i) => (
                            <div key={i} className={`relative bg-white rounded-3xl p-6 border-2 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl flex flex-col ${plan.popular ? 'border-emerald-500 shadow-lg' : 'border-transparent shadow-sm'}`}>
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-md whitespace-nowrap">
                                        Most Popular
                                    </div>
                                )}

                                <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold self-start mb-4 bg-${plan.color}-100 text-${plan.color}-700`}>
                                    {plan.msg}
                                </div>

                                <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                                <p className="text-slate-500 text-sm mb-6 min-h-[40px]">{plan.description}</p>

                                <div className="mb-6">
                                    <span className="text-4xl font-extrabold text-slate-900">{currencies[currency].symbol}{getPrice(plan.basePrice)}</span>
                                    <span className="text-slate-500 font-medium">/{billingCycle === 'monthly' ? 'mo' : 'qtr'}</span>
                                    {billingCycle === 'quarterly' && (
                                        <p className="text-emerald-500 text-xs font-bold mt-1">Billed ${getPrice(plan.basePrice)} every 3 months</p>
                                    )}
                                </div>

                                <div className="space-y-4 mb-8 flex-1">
                                    <div className="flex items-center gap-3 text-slate-700 font-bold border-b border-gray-100 pb-2">
                                        <Star className="text-amber-400" size={18} fill="currentColor" />
                                        {plan.classes} / month
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-700 font-bold border-b border-gray-100 pb-2">
                                        <Zap className="text-amber-400" size={18} fill="currentColor" />
                                        {plan.duration} per class
                                    </div>
                                    {plan.features.map((feature, j) => (
                                        <div key={j} className="flex items-start gap-3 text-sm text-slate-600">
                                            <Check size={16} className={`text-${plan.color}-500 shrink-0 mt-0.5`} strokeWidth={3} />
                                            {feature}
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    href={`/book-trial?plan=${plan.name}`}
                                    className={`w-full py-3 rounded-xl font-bold text-center transition-all ${plan.popular
                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'
                                            : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                                        }`}
                                >
                                    Select Plan
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Money Back Guarantee */}
            <section className="bg-slate-900 text-white py-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <Shield size={64} className="mx-auto text-emerald-400 mb-6" />
                    <h2 className="text-3xl font-bold mb-4">100% Satisfaction Guarantee</h2>
                    <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
                        We are confident in our tutors' quality. If you are not satisfied with your first month of classes, we will refund your payment in full. No questions asked.
                    </p>
                    <Link href="/contact" className="text-emerald-400 font-bold hover:text-emerald-300 underline">
                        Read full refund policy
                    </Link>
                </div>
            </section>

            {/* FAQs */}
            <section className="py-20 bg-white">
                <div className="max-w-3xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Common Questions</h2>
                    <div className="space-y-6">
                        {[
                            { q: "Can I change my plan later?", a: "Yes, you can upgrade, downgrade, or cancel your plan at any time from your dashboard." },
                            { q: "Is there a contract?", a: "No, all our plans are month-to-month. There are no long-term commitments or cancellation fees." },
                            { q: "Do you offer family discounts?", a: "Yes! Our Family Plan covers up to 2 students. Contact support for larger families." },
                            { q: "How do I pay?", a: "We accept all major credit cards, PayPal, and bank transfers for quarterly payments." }
                        ].map((faq, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg h-fit shrink-0">
                                    <HelpCircle size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-900 mb-2">{faq.q}</h3>
                                    <p className="text-slate-600 leading-relaxed">{faq.a}</p>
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
