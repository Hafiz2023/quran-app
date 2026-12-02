"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { COURSE_VIDEOS, CourseVideoGallery } from "@/components/CourseVideoGallery";
import { Calendar, CheckCircle, Clock, Shield } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function WatchIntroContent() {
    const searchParams = useSearchParams();
    const courseParam = searchParams.get("course") ?? undefined;

    const benefits = [
        "See our live classroom and pronunciation approach",
        "Watch step-by-step Arabic, Hifz, and Noorani Qaida lessons",
        "Learn directly from certified Qaris and Arabic specialists",
        "Book a free 1-on-1 trial session right after previewing",
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            <section className="relative pt-24 pb-20 overflow-hidden bg-emerald-900 text-white">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="max-w-3xl">
                        <span className="text-emerald-300 font-bold tracking-wide uppercase text-sm mb-3 block">
                            Course Previews &amp; Walkthroughs
                        </span>
                        <h1 className="text-4xl md:text-5xl font-extrabold mb-5 leading-tight">
                            Watch Sample Lessons &amp;{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-300">
                                Teaching Methodology
                            </span>
                        </h1>
                        <p className="text-emerald-100 text-lg mb-8 leading-relaxed">
                            Preview real Arabic alphabet, Hifz memorization, and Noorani Qaida lessons before booking your free trial session.
                        </p>

                        <ul className="grid sm:grid-cols-2 gap-3 mb-9">
                            {benefits.map((benefit, i) => (
                                <li key={i} className="flex items-center gap-2.5 text-sm text-emerald-50">
                                    <CheckCircle size={16} className="text-emerald-300 shrink-0" />
                                    {benefit}
                                </li>
                            ))}
                        </ul>

                        <Link
                            href="/book-trial"
                            className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-emerald-950 bg-white hover:bg-emerald-50 transition-all shadow-lg"
                        >
                            Book Your Free Trial Now
                        </Link>
                    </div>
                </div>
            </section>

            <CourseVideoGallery
                videos={COURSE_VIDEOS}
                initialVideoId={courseParam}
                heading="Featured Course & Methodology Videos"
                subheading="Choose any Arabic, Hifz, or Noorani Qaida lesson below to watch inline or open directly on YouTube."
            />

            <section className="bg-slate-50 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Clock size={30} className="text-emerald-600" />,
                                title: "Flexible Timing",
                                desc: "Choose classes 24/7 according to your timezone.",
                            },
                            {
                                icon: <Shield size={30} className="text-emerald-600" />,
                                title: "Certified Tutors",
                                desc: "Learn from qualified teachers with Ijazah and years of online experience.",
                            },
                            {
                                icon: <Calendar size={30} className="text-emerald-600" />,
                                title: "Easy Scheduling",
                                desc: "Book or adjust your preferred tutor and time slot from your dashboard.",
                            },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-xs"
                            >
                                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-5">
                                    {item.icon}
                                </div>
                                <h3 className="font-bold text-xl mb-2 text-slate-900">{item.title}</h3>
                                <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}

export default function WatchIntroPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading videos...</div>}>
            <WatchIntroContent />
        </Suspense>
    );
}
