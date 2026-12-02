"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { CheckCircle, Play, Star, Award, Clock, Users } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

export default function TajweedPage() {
    const [activeLevel, setActiveLevel] = useState("beginner");

    const levels = {
        beginner: {
            title: "Foundation Level",
            duration: "3 Months",
            topics: [
                "Arabic Alphabets & Pronunciation",
                "Points of Articulation (Makharij)",
                "Characteristics of Letters (Sifaat)",
                "Heavy and Light Letters"
            ]
        },
        intermediate: {
            title: "Rules Mastery",
            duration: "4 Months",
            topics: [
                "Noon Saakin & Tanween Rules",
                "Meem Saakin Rules",
                "Madd (Prolongation) Rules",
                "Qalqalah (Echoing Sound)"
            ]
        },
        advanced: {
            title: "Recitation Excellence",
            duration: "5 Months",
            topics: [
                "Stopping and Starting (Waqf & Ibtida)",
                "Advanced Sifaat",
                "Recitation Styles (Maqamat introduction)",
                "Ijazah Preparation"
            ]
        }
    };

    return (
        <main className="min-h-screen bg-white">
            <Navbar />
            <PageHeader
                title="Online Tajweed Course"
                description="Master the art of Quranic recitation. Learn to pronounce every letter correctly from its point of articulation with our certified tutors."
                parent={{ name: "Courses", href: "/#courses" }}
                backgroundImage="https://images.unsplash.com/photo-1584286595398-a59f21d313f5?q=80&w=2000&auto=format&fit=crop"
            />

            {/* Overview Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm mb-2 block">Why Tajweed Matters</span>
                            <h2 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
                                Give every letter its <span className="text-emerald-600">Right</span> and <span className="text-emerald-600">Due</span>
                            </h2>
                            <p className="text-lg text-gray-600 leading-relaxed mb-6">
                                Tajweed is not just about accents; it&apos;s about preserving the divine revelation as it was revealed to Prophet Muhammad (PBUH). Incorrect pronunciation can change the meaning of the verses.
                            </p>
                            <p className="text-lg text-gray-600 leading-relaxed mb-8">
                                Our course takes you systematically through the rules, from basic alphabets to advanced phonetic intricacies, ensuring your recitation is beautiful and accurate.
                            </p>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex items-start gap-4">
                                    <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
                                        <Users size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">1-on-1 Focus</h4>
                                        <p className="text-sm text-gray-500">Personalized attention</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
                                        <Award size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">Certified Tutors</h4>
                                        <p className="text-sm text-gray-500">Ijazah holders</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-600 rounded-2xl transform rotate-3 opacity-10"></div>
                            <div className="relative bg-white border border-gray-100 rounded-2xl shadow-xl p-8">
                                <h3 className="text-2xl font-bold text-gray-900 mb-6">Course Highlights</h3>
                                <ul className="space-y-4">
                                    {[
                                        "Correct pronunciation of Arabic letters",
                                        "Understanding Makharij (Exit points)",
                                        "Mastering Ghunnah based rules",
                                        "Rules of Hamzah",
                                        "Practical recitation practice"
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-gray-700">
                                            <CheckCircle className="text-emerald-500 flex-shrink-0" size={20} />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/book-trial"
                                    className="w-full mt-8 bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center min-h-[48px]"
                                >
                                    Book Your First Class
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Curriculum Levels */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Structured Learning Path</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            We&apos;ve divided the comprehensive Tajweed sciences into manageable levels to ensure steady progress.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {(Object.keys(levels) as Array<keyof typeof levels>).map((key) => (
                            <div
                                key={key}
                                onClick={() => setActiveLevel(key)}
                                className={clsx(
                                    "cursor-pointer rounded-2xl p-8 border-2 transition-all duration-300 relative overflow-hidden",
                                    activeLevel === key ? "bg-white border-emerald-500 shadow-xl scale-105 z-10" : "bg-white border-transparent hover:border-gray-200 hover:shadow-lg opacity-70 hover:opacity-100"
                                )}
                            >
                                {activeLevel === key && (
                                    <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                                        Selected
                                    </div>
                                )}
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{levels[key].title}</h3>
                                <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium mb-6">
                                    <Clock size={16} />
                                    {levels[key].duration}
                                </div>

                                <ul className="space-y-3">
                                    {levels[key].topics.map((topic, idx) => (
                                        <li key={idx} className="flex items-start gap-3 text-sm text-gray-600">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></div>
                                            {topic}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tutors Snippet */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-extrabold text-gray-900">Learn from the Masters</h2>
                    </div>

                    <div className="bg-emerald-900 rounded-3xl overflow-hidden shadow-2xl relative">
                        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                        <div className="grid md:grid-cols-2 items-center relative z-10">
                            <div className="p-12 text-white">
                                <div className="flex items-center gap-2 text-emerald-300 font-bold mb-4">
                                    <Star className="fill-current" size={20} />
                                    <span>Featured Tutor</span>
                                </div>
                                <h3 className="text-3xl font-bold mb-4">Sheikh Abdur Rahman</h3>
                                <p className="text-emerald-100 mb-6 leading-relaxed">
                                    &ldquo;Tajweed is the soul of the Quran. My goal is to help you connect with the words of Allah not just intellectually, but spiritually through beautiful recitation.&rdquo;
                                </p>
                                <div className="flex flex-wrap gap-3 text-sm font-medium">
                                    <div className="bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
                                        15 Years Experience
                                    </div>
                                    <div className="bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
                                        Ijazah in 10 Qira&apos;at
                                    </div>
                                </div>
                            </div>
                            <div className="h-full bg-emerald-800/50 flex items-center justify-center p-8 sm:p-12">
                                <Link
                                    href="/watch-intro"
                                    aria-label="Watch Tajweed Intro Video"
                                    className="w-full max-w-md aspect-video bg-black/30 rounded-2xl flex items-center justify-center border border-white/20 shadow-inner group cursor-pointer hover:bg-black/40 transition-colors"
                                >
                                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md group-hover:scale-110 transition-transform">
                                        <Play className="fill-white text-white ml-1" size={32} />
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Frequently Asked Questions</h2>
                    <div className="space-y-6">
                        {[
                            { q: "Do I need to know Arabic to learn Tajweed?", a: "No, you don't. We start from the very basics. However, basic reading knowledge helps facilitate the process." },
                            { q: "How long does it take to master Tajweed?", a: "It varies by individual, but typically a dedicated student can master the basics in 3-4 months and advanced rules in 6-12 months." },
                            { q: "Can I get an Ijazah through this course?", a: "Yes, advanced students who master the recitation and theory can undergo testing for an Ijazah with our certified Sheikhs." }
                        ].map((item, i) => (
                            <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                <h4 className="text-lg font-bold text-gray-900 mb-2">{item.q}</h4>
                                <p className="text-gray-600">{item.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-20 bg-white border-t border-gray-100">
                <div className="max-w-4xl mx-auto text-center px-4">
                    <h2 className="text-4xl font-bold text-gray-900 mb-6">Start Your Journey Today</h2>
                    <p className="text-xl text-gray-600 mb-10">
                        Join over 10,000 students mastering their recitation.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="px-10 py-4 bg-emerald-600 text-white rounded-full font-bold text-lg hover:bg-emerald-700 transition-colors shadow-lg">
                            Get Started Free
                        </button>
                        <button className="px-10 py-4 bg-gray-100 text-gray-900 rounded-full font-bold text-lg hover:bg-gray-200 transition-colors">
                            View Syllabus
                        </button>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
