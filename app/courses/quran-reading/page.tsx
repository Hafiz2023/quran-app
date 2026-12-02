"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import { Star, Sparkles, CheckCircle, Play, Clock, Calendar, Shield, ChevronDown, ChevronUp, Award, Heart } from "lucide-react";
import { useState } from "react";

export default function QuranReadingPage() {
    const [open, setOpen] = useState<number | null>(0);

    const syllabus = [
        {
            title: "Level 1: Juz Amma (Part 30)",
            items: [
                "Recitation of short Surahs (An-Nas to An-Naba)",
                "Focus on connecting heavy and light letters",
                "Application of basic rules learned in Qaida",
                "Correction of common pronunciation errors"
            ]
        },
        {
            title: "Level 2: Tajweed Application",
            items: [
                "Rules of Noon Saakin and Tanween (Izhar, Iqlab, Idgham, Ikhfa)",
                "Rules of Meem Saakin",
                "Madd rules (Prolongation) in practice",
                "Heavy and Light Raa (Ra At-Tafkheem/Tarqeeq)"
            ]
        },
        {
            title: "Level 3: Fluency & Flow (Rawan)",
            items: [
                "Improving reading speed without compromising rules",
                "Breath control techniques",
                "Connecting words smoothly (Wasl)",
                "Reading longer verses with ease"
            ]
        },
        {
            title: "Level 4: Stopping Signs (Waqf)",
            items: [
                "Understanding different stop signs (Jeem, Laa, Meem, etc.)",
                "How to stop on different endings",
                "Starting after a stop (Ibtida)"
            ]
        },
        {
            title: "Level 5: Selected Surahs & Supplications",
            items: [
                "Surah Yaseen, Ar-Rahman, Al-Mulk, Al-Waqiah",
                "Daily Duas from Quran and Sunnah",
                "Ayat-ul-Kursi and last verses of Al-Baqarah"
            ]
        },
        {
            title: "Level 6: Complete Quran Recitation (Nazra)",
            items: [
                "Recitation of the entire Quran from Al-Fatiha to An-Nas",
                "Completion certification",
                "Final review of Tajweed implementation"
            ]
        }
    ];

    const toggleAccordion = (index: number) => {
        setOpen(open === index ? null : index);
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 overflow-hidden bg-emerald-950">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8 animate-in slide-in-from-left duration-700">
                            <div className="inline-flex items-center gap-2 bg-emerald-900/50 text-emerald-100 px-4 py-1.5 rounded-full text-sm font-semibold border border-emerald-700 backdrop-blur-sm">
                                <Award size={16} className="text-amber-400" />
                                <span>Intermediate Level Course</span>
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight">
                                Recite with <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-400">Beauty & Precision</span>
                            </h1>

                            <p className="text-lg text-emerald-100 leading-relaxed max-w-xl">
                                Move beyond basic reading. Master the art of Tarteel, apply Tajweed rules effortlessly, and connect deeply with the words of Allah.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link href="/book-trial" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-emerald-950 bg-white hover:bg-emerald-50 transition-all duration-300 shadow-lg w-full sm:w-auto">
                                    Book Free Assessment
                                </Link>
                                <Link href="/watch-intro" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-white border border-emerald-500 hover:bg-emerald-900/50 transition-all duration-300 gap-2 w-full sm:w-auto">
                                    <Play size={20} /> Listen to Demo
                                </Link>
                            </div>

                            <div className="flex flex-wrap items-center gap-6 text-emerald-200/80 text-sm font-medium pt-4">
                                <div className="flex items-center gap-2"><Clock size={18} /> 45 Min Classes</div>
                                <div className="flex items-center gap-2"><Calendar size={18} /> 3-5 Days/Week</div>
                                <div className="flex items-center gap-2"><Shield size={18} /> Ijazah Holder Tutors</div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative z-10 bg-white rounded-3xl p-2 shadow-2xl">
                                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/hero-student-session.jpg"
                                        alt="Quran Reading Online Session"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="absolute top-5 right-5 bg-white/95 backdrop-blur-sm text-emerald-900 px-4 py-2.5 rounded-xl shadow-lg flex flex-col items-center">
                                    <span className="font-bold text-2xl">100%</span>
                                    <span className="text-[11px] font-bold uppercase tracking-wider">Satisfaction</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Importance Section */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Goals</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Why Take This Course?</h2>
                        <p className="mt-4 max-w-2xl text-lg text-gray-500 mx-auto">
                            &ldquo;Verily the one who recites the Quran beautifully, smoothly, and precisely, he will be in the company of the noble and obedient angels.&rdquo;
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Confidence in Prayer",
                                desc: "Recite Surahs in your Salah without the fear of making major mistakes (Lahne Jali).",
                                icon: <HeartIcon />
                            },
                            {
                                title: "Tarteel & Melody",
                                desc: "Improve your vocal tone and learn to read with a beautiful, moderate pace.",
                                icon: <MicIcon />
                            },
                            {
                                title: "Deeper Connection",
                                desc: "Fluent reading allows you to focus on the meaning and message of the verses.",
                                icon: <BookIcon />
                            }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group">
                                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 transition-colors duration-300 shadow-sm">
                                    <div className="text-emerald-600 group-hover:text-white transition-colors duration-300">
                                        {feature.icon}
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Syllabus Section */}
            <section className="py-20 bg-emerald-50/50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Curriculum</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Learning Path</h2>
                    </div>

                    <div className="space-y-4">
                        {syllabus.map((chapter, index) => (
                            <div key={index} className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:border-emerald-300 transition-colors shadow-sm">
                                <button
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${open === index ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <span className={`font-bold text-lg block ${open === index ? 'text-emerald-700' : 'text-gray-900'}`}>
                                                {chapter.title}
                                            </span>
                                        </div>
                                    </div>
                                    {open === index ? <ChevronUp className="text-emerald-600" /> : <ChevronDown className="text-gray-400" />}
                                </button>

                                <div className={`overflow-hidden transition-all duration-300 ${open === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="p-6 pt-0 pl-20 bg-gray-50/30">
                                        <ul className="space-y-3">
                                            {chapter.items.map((item, itemIndex) => (
                                                <li key={itemIndex} className="flex items-center gap-3 text-gray-700 font-medium">
                                                    <CheckCircle size={18} className="text-emerald-500 shrink-0" />
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Who is this for? */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Is this course right for you?</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-slate-50 p-8 rounded-2xl border border-gray-200 relative">
                            <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                                <Sparkles className="text-amber-500" size={20} /> Post-Qaida Students
                            </h3>
                            <p className="text-gray-600">If you have finished the Noorani Qaida and want to start reading the Quran fluently.</p>
                        </div>
                        <div className="bg-slate-50 p-8 rounded-2xl border border-gray-200 relative">
                            <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                                <Star className="text-blue-500" size={20} /> Correction Seekers
                            </h3>
                            <p className="text-gray-600">If you already read the Quran but make pronunciation mistakes or struggle with Tajweed.</p>
                        </div>
                        <div className="bg-slate-50 p-8 rounded-2xl border border-gray-200 relative">
                            <h3 className="font-bold text-xl mb-3 flex items-center gap-2">
                                <Heart className="text-rose-500" size={20} /> Spiritual Seekers
                            </h3>
                            <p className="text-gray-600">Anyone wishing to beautify their recitation and get closer to the Quran&apos;s message.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-emerald-950 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Experience the Difference</h2>
                    <p className="text-emerald-200 text-xl mb-10 max-w-2xl mx-auto">
                        Join thousands of students who have improved their recitation with our expert guidance.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/book-trial" className="bg-emerald-500 text-white font-bold py-4 px-10 rounded-full hover:bg-emerald-400 transition-all shadow-xl hover:-translate-y-1 ring-4 ring-emerald-500/30">
                            Book Free Assessment
                        </Link>
                        <Link href="/support" className="bg-transparent border-2 border-emerald-700 text-emerald-100 font-bold py-4 px-10 rounded-full hover:bg-emerald-900 transition-all">
                            Talk to Support
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}

// Simple Icon Components
function MicIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
    )
}

function HeartIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
    )
}

function BookIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg>
    )
}
