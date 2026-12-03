"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { CheckCircle, DollarSign, Calendar, Users, Briefcase, Award, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function BecomeTutorPage() {
    const benefits = [
        {
            title: "Earn Good Income",
            desc: "Set your own hourly rates and keep a high percentage of your earnings. Top tutors earn $1000+ monthly.",
            icon: <DollarSign size={24} className="text-emerald-600" />
        },
        {
            title: "Flexible Schedule",
            desc: "Be your own boss. Teach as much or as little as you want. Open slots in your calendar that work for you.",
            icon: <Calendar size={24} className="text-blue-600" />
        },
        {
            title: "Global Student Base",
            desc: "Connect with students from over 80 countries. Teach eager learners from diverse backgrounds.",
            icon: <Users size={24} className="text-purple-600" />
        },
        {
            title: "Professional Growth",
            desc: "Access training resources, webinars, and certification programs to enhance your teaching skills.",
            icon: <Briefcase size={24} className="text-orange-600" />
        }
    ];

    const steps = [
        { name: "Sign Up", desc: "Create your tutor profile with details about your qualifications and experience.", status: "1" },
        { name: "Verification", desc: "Upload your ID and Quran teaching certificates (Ijazah) for our team to review.", status: "2" },
        { name: "Interview", desc: "Pass a short online interview and recitation test to demonstrate your expertise.", status: "3" },
        { name: "Start Teaching", desc: "Once approved, set your schedule and start getting bookings immediately.", status: "4" }
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />
            <PageHeader
                title="Become a Tutor"
                description="Share your knowledge, earn a halal income, and impact lives globally."
                backgroundImage="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=2000"
            />

            {/* Hero Section Extension */}
            <section className="-mt-16 relative z-20 pb-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Join the world&apos;s #1 Quran learning platform</h2>
                            <div className="flex flex-col sm:flex-row gap-4 text-gray-600 mb-6">
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={20} className="text-emerald-500" /> 500+ Active Tutors
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={20} className="text-emerald-500" /> 4.9/5 Average Rating
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={20} className="text-emerald-500" /> Weekly Payouts
                                </div>
                            </div>
                        </div>
                        <Link href="/signup?role=tutor" className="bg-emerald-600 text-white font-bold py-4 px-10 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 whitespace-nowrap">
                            Apply Now
                        </Link>
                    </div>
                </div>
            </section>

            {/* Benefits */}
            <section className="py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="text-emerald-600 font-bold uppercase tracking-wide text-sm">Why Join Us?</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Teach Your Way</h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {benefits.map((b, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all hover:-translate-y-1">
                                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center mb-6">
                                    {b.icon}
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-3">{b.title}</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{b.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it Works - Steps */}
            <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold">How to Get Started</h2>
                        <p className="text-slate-400 mt-4">The application process is simple and transparent.</p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-8 relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-6 left-0 w-full h-0.5 bg-slate-700 z-0"></div>

                        {steps.map((step, i) => (
                            <div key={i} className="relative z-10 text-center">
                                <div className="w-12 h-12 mx-auto bg-emerald-600 rounded-full flex items-center justify-center font-bold text-xl border-4 border-slate-900 mb-6 shadow-lg shadow-emerald-500/20">
                                    {step.status}
                                </div>
                                <h3 className="font-bold text-lg mb-2">{step.name}</h3>
                                <p className="text-slate-400 text-sm">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Requirements */}
            <section className="py-20">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-emerald-50 rounded-3xl p-10 border border-emerald-100">
                        <div className="flex flex-col md:flex-row gap-10 items-center">
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Requirements</h2>
                                <ul className="space-y-4">
                                    {[
                                        "Must be a Hafiz or have strong Tajweed knowledge",
                                        "Fluency in English or Urdu",
                                        "Stable internet connection and good quality microphone",
                                        "Passion for teaching and patience with children",
                                        "Availability for at least 10 hours per week"
                                    ].map((req, i) => (
                                        <li key={i} className="flex items-start gap-3 text-gray-700">
                                            <CheckCircle size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                                            {req}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="shrink-0 bg-white p-6 rounded-2xl shadow-lg -rotate-2">
                                <Award size={48} className="text-emerald-600 mb-4" />
                                <p className="font-bold text-gray-900">Certificate Required</p>
                                <p className="text-xs text-gray-500">Upload proofs during signup</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-white border-t border-gray-100">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-6">Ready to inspire the next generation?</h2>
                    <p className="text-gray-500 mb-10 text-lg">
                        Join our community of educators and start your journey today.
                    </p>
                    <Link href="/signup?role=tutor" className="inline-flex items-center gap-2 bg-emerald-600 text-white font-bold py-4 px-12 rounded-full hover:bg-emerald-700 transition-all shadow-xl hover:-translate-y-1">
                        Create Tutor Account <ArrowRight size={20} />
                    </Link>
                </div>
            </section>

            <Footer />
        </main>
    );
}
