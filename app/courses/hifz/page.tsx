"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { Mic, Heart, Trophy, Calculator, BookOpen, CheckCircle, Play, Star, Clock, Calendar, Shield, ChevronDown, ChevronUp, Award } from "lucide-react";
import { useState } from "react";

export default function HifzPage() {
    const [open, setOpen] = useState<number | null>(0);

    const tracks = [
        {
            title: "Track 1: Juz Amma (User-Friendly Start)",
            description: "Perfect for beginners and kids. Memorize the 30th Juz containing short efficiency Surahs.",
            duration: "6-8 Months"
        },
        {
            title: "Track 2: Selected Surahs",
            description: "Memorize important Surahs like Yaseen, Al-Mulk, Al-Waqiah, and Al-Kahf.",
            duration: "4-6 Months"
        },
        {
            title: "Track 3: Full Quran Hifz",
            description: "The complete journey from Al-Fatiha to An-Nas. Requires dedication and consistency.",
            duration: "2-3 Years"
        },
        {
            title: "Track 4: Hifz Revision (Ijazah)",
            description: "For those who have completed Hifz and want to strengthen their retention or get certified.",
            duration: "Custom"
        }
    ];

    const methodology = [
        {
            title: "New Lesson (Sabaq)",
            desc: "Daily assignment of new verses. The amount depends on the student's capacity and time."
        },
        {
            title: "Recent Revision (Sabaqi)",
            desc: "Reviewing the verses memorized in the last 7 days to ensure they move to long-term memory."
        },
        {
            title: "Old Revision (Manzil)",
            desc: "Systematic review of older portions (Juz) to prevent forgetting previous lessons."
        }
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 overflow-hidden bg-purple-950">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8 animate-in slide-in-from-left duration-700">
                            <div className="inline-flex items-center gap-2 bg-purple-900/50 text-purple-100 px-4 py-1.5 rounded-full text-sm font-semibold border border-purple-700 backdrop-blur-sm">
                                <Trophy size={16} className="text-amber-400" />
                                <span>Premier Memorization Program</span>
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight">
                                Carry the Light <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-pink-400">In Your Heart</span>
                            </h1>

                            <p className="text-lg text-purple-100 leading-relaxed max-w-xl">
                                Embark on the noble journey of becoming a Hafiz. Our structured "Retention-First" methodology ensures you memorize specifically and never forget.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link href="/book-trial" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-purple-950 bg-white hover:bg-purple-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                                    Start Hifz Journey
                                </Link>
                                <button className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-white border border-purple-500 hover:bg-purple-900/50 transition-all duration-300 gap-2">
                                    <Play size={20} /> Methodology Video
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-6 text-purple-200/80 text-sm font-medium pt-4">
                                <div className="flex items-center gap-2"><Clock size={18} /> 60 Min Classes</div>
                                <div className="flex items-center gap-2"><Calendar size={18} /> 5-6 Days/Week</div>
                                <div className="flex items-center gap-2"><Shield size={18} /> Expert Huffaz</div>
                            </div>
                        </div>

                        <div className="relative hidden lg:block animate-in slide-in-from-right duration-700">
                            <div className="absolute top-10 -right-10 w-full h-full bg-purple-600 rounded-3xl -z-10 rotate-6 opacity-30 blur-2xl"></div>
                            <div className="relative z-10 bg-white rounded-3xl p-2 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500">
                                <img
                                    src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=1000&auto=format&fit=crop"
                                    alt="Hifz Student"
                                    className="rounded-2xl w-full object-cover aspect-[4/3] grayscale-[20%]"
                                />
                                <div className="absolute -bottom-6 -left-6 bg-white text-purple-900 p-6 rounded-xl shadow-xl border border-purple-100 max-w-xs">
                                    <p className="font-serif italic text-lg leading-snug">
                                        "The one who recites the Quran and memorizes it will be with the noble righteous scribes."
                                    </p>
                                    <p className="text-xs text-purple-500 font-bold mt-2 uppercase tracking-wide">- Al-Bukhari</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Memorize? */}
            <section className="py-20 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="text-purple-600 font-bold tracking-wide uppercase text-sm">Benefits</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Rewards of a Hafiz</h2>
                        <p className="mt-4 max-w-2xl text-lg text-gray-500 mx-auto">
                            It is not just about memory; it is about spiritual elevation and mental discipline.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Highest Rank in Jannah",
                                desc: "You will be told to recite and ascend. Your rank will be at the last verse you recite.",
                                icon: <Trophy className="text-amber-500" size={32} />
                            },
                            {
                                title: "Intercession",
                                desc: "The Quran will intercede for its companion on the Day of Judgment.",
                                icon: <Heart className="text-rose-500" size={32} />
                            },
                            {
                                title: "Mental Sharpness",
                                desc: "Memorization enhances cognitive abilities, focus, and discipline in daily life.",
                                icon: <Calculator className="text-blue-500" size={32} />
                            }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group text-center hover:-translate-y-1">
                                <div className="w-16 h-16 mx-auto bg-slate-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Methodology - Dark Section */}
            <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <span className="text-purple-400 font-bold tracking-wide uppercase text-sm mb-2 block">Our approach</span>
                            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">The 3-Step Hifz System</h2>
                            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
                                The biggest challenge in Hifz is forgetting what you memorized. Our system prioritizes revision over new lessons to ensuring strong retention.
                            </p>

                            <div className="space-y-6">
                                {methodology.map((step, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center text-xl font-bold shrink-0 shadow-lg shadow-purple-900/50">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold mb-2">{step.title}</h4>
                                            <p className="text-slate-400 leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white/5 p-8 rounded-3xl border border-white/10 backdrop-blur-sm">
                            <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                                <BookOpen className="text-purple-400" /> Available Tracks
                            </h3>
                            <div className="space-y-4">
                                {tracks.map((track, i) => (
                                    <div key={i} className="bg-white/5 p-4 rounded-xl hover:bg-white/10 transition-colors border border-white/5">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-lg">{track.title}</h4>
                                            <span className="text-xs font-bold bg-purple-500/20 text-purple-300 px-2 py-1 rounded">
                                                {track.duration}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-400">{track.description}</p>
                                    </div>
                                ))}
                            </div>
                            <Link href="/book-trial" className="block w-full text-center bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl mt-8 transition-colors shadow-lg">
                                Choose Your Track
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-purple-950 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <div className="inline-block p-3 rounded-full bg-purple-800/50 mb-6">
                        <Award className="text-purple-300 w-8 h-8" />
                    </div>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Ready to Commit?</h2>
                    <p className="text-purple-200 text-xl mb-10 max-w-2xl mx-auto">
                        This involves a long-term commitment. Book a consultation to discuss if this program is right for you or your child.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/book-trial" className="bg-white text-purple-950 font-bold py-4 px-10 rounded-full hover:bg-purple-50 transition-all shadow-xl hover:-translate-y-1">
                            Book Free Assessment
                        </Link>
                        <Link href="/support" className="bg-transparent border-2 border-purple-400 text-purple-100 font-bold py-4 px-10 rounded-full hover:bg-purple-900/50 transition-all">
                            Talk to Counselor
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
