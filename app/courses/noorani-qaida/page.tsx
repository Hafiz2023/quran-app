"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Star, Sparkles, CheckCircle, Play, Clock, Calendar, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function NooraniQaidaPage() {
    const [open, setOpen] = useState<number | null>(0);

    const syllabus = [
        {
            title: "Chapter 1: The Arabic Alphabets (Huroof)",
            items: [
                "Recognition of individual letters",
                "Makharij (Points of Articulation)",
                "Bold and Light letters",
                "Practice of pronunciation"
            ]
        },
        {
            title: "Chapter 2: Compounds Letters (Murakkabat)",
            items: [
                "Joining letters together",
                "Recognition of shapes in different positions",
                "Connecting forms (Initial, Medial, Final)"
            ]
        },
        {
            title: "Chapter 3: Movements (Harakaat)",
            items: [
                "Fatha, Kasrah, Dammah",
                "Understanding short vowels",
                "Improving fluency"
            ]
        },
        {
            title: "Chapter 4: Tanween & Nunation",
            items: [
                "Double Fatha, Double Kasrah, Double Dammah",
                "Sound of 'N' at the end"
            ]
        },
        {
            title: "Chapter 5: Sukoon & Jazm",
            items: [
                "Concept of linking letters",
                "Letters of Qalqalah (Echoing sound)",
                "Hams and Jahr qualities"
            ]
        },
        {
            title: "Chapter 6: Madd (Prolongation)",
            items: [
                "Madd Asli (Natural prolongation)",
                "Madd Far'i (Secondary prolongation)",
                "Vertical Fatha, Kasrah, Dammah"
            ]
        },
        {
            title: "Chapter 7: Tashdeed (Emphasis)",
            items: [
                "Strengthening the letter",
                "Ghunnah rules (Nasal sound)",
                "Combining Tashdeed with other vowels"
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
            <section className="relative pt-20 pb-32 overflow-hidden bg-emerald-900">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8">
                            <div className="inline-flex items-center gap-2 bg-emerald-800/50 text-emerald-100 px-4 py-1.5 rounded-full text-sm font-semibold border border-emerald-700 backdrop-blur-sm">
                                <Sparkles size={16} className="text-amber-400" />
                                <span>Most Popular Foundation Course</span>
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight">
                                Master the Basics with <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-400">Noorani Qaida</span>
                            </h1>

                            <p className="text-lg text-emerald-100 leading-relaxed max-w-xl">
                                The essential first step to reading the Holy Quran. Learn exact pronunciation (Makharij) and fundamental Tajweed rules in a structured, easy-to-understand manner.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link href="/book-trial" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-emerald-900 bg-white hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                                    Start Free Trial
                                </Link>
                                <Link href="/watch-intro?course=noorani-qaida" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-white border border-emerald-500 hover:bg-emerald-800/50 transition-all duration-300 gap-2">
                                    <Play size={20} /> Watch Sample Lesson
                                </Link>
                            </div>

                            <div className="flex items-center gap-6 text-emerald-200/80 text-sm font-medium pt-4">
                                <div className="flex items-center gap-2"><Clock size={18} /> 30 Min Classes</div>
                                <div className="flex items-center gap-2"><Calendar size={18} /> Flexible Schedule</div>
                                <div className="flex items-center gap-2"><Shield size={18} /> Certified Tutors</div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative z-10 bg-white rounded-3xl p-2 shadow-2xl">
                                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/hero-quran-desk.jpg"
                                        alt="Noorani Qaida and Quran learning setup"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 bg-emerald-600 text-white p-4 rounded-xl shadow-lg inline-flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-lg"><Star fill="currentColor" /></div>
                                    <div>
                                        <div className="font-bold text-lg">4.9/5</div>
                                        <div className="text-xs text-emerald-100">Student Rating</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Noorani Qaida? */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Importance</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Why Start Here?</h2>
                        <p className="mt-4 max-w-2xl text-lg text-gray-500 mx-auto">
                            You cannot build a strong building on a weak foundation. Noorani Qaida is the bedrock of correct Quranic recitation.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Correct Pronunciation",
                                desc: "Learn the exact exit points (Makharij) of all 29 Arabic letters.",
                                icon: <MicIcon />
                            },
                            {
                                title: "Identify Mistakes",
                                desc: "Differentiate between similar sounding letters like 'Qaf' and 'Kaf'.",
                                icon: <EyeIcon />
                            },
                            {
                                title: "Tajweed Basics",
                                desc: "Understand core rules like Ghunnah, Qalqalah, and Madd naturally.",
                                icon: <BookIcon />
                            }
                        ].map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 transition-colors duration-300">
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
            <section className="py-20 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Curriculum</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">Course Syllabus</h2>
                    </div>

                    <div className="space-y-4">
                        {syllabus.map((chapter, index) => (
                            <div key={index} className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:border-emerald-200 transition-colors">
                                <button
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${open === index ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                                            {index + 1}
                                        </div>
                                        <span className={`font-bold text-lg ${open === index ? 'text-emerald-700' : 'text-gray-900'}`}>
                                            {chapter.title}
                                        </span>
                                    </div>
                                    {open === index ? <ChevronUp className="text-emerald-600" /> : <ChevronDown className="text-gray-400" />}
                                </button>

                                <div className={`overflow-hidden transition-all duration-300 ${open === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="p-6 pt-0 pl-20 bg-gray-50/50">
                                        <ul className="space-y-3">
                                            {chapter.items.map((item, itemIndex) => (
                                                <li key={itemIndex} className="flex items-center gap-3 text-gray-600">
                                                    <CheckCircle size={16} className="text-emerald-500 shrink-0" />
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
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Who is this course for?</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-6">
                                    <Sparkles size={28} />
                                </div>
                                <h3 className="font-bold text-xl mb-3">Kids (5+ Years)</h3>
                                <p className="text-gray-600">Perfect for children starting their Quranic education. We use fun, interactive methods to keep them engaged.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                                    <Star size={28} />
                                </div>
                                <h3 className="font-bold text-xl mb-3">Beginner Adults</h3>
                                <p className="text-gray-600">Never had the chance to learn? It's never too late. Learn at your own pace with a private tutor.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            <div className="relative z-10">
                                <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
                                    <CheckCircle size={28} />
                                </div>
                                <h3 className="font-bold text-xl mb-3">Re-learners</h3>
                                <p className="text-gray-600">Know how to read but struggling with tajweed? This course will fix your foundation.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-emerald-900 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Start Your Journey Today</h2>
                    <p className="text-emerald-100 text-xl mb-10 max-w-2xl mx-auto">Book your free trial class now and experience the quality of our teaching firsthand.</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/book-trial" className="bg-white text-emerald-900 font-bold py-4 px-10 rounded-full hover:bg-emerald-50 transition-all shadow-xl hover:-translate-y-1">
                            Book Free Trial
                        </Link>
                        <Link href="/support" className="bg-transparent border-2 border-white text-white font-bold py-4 px-10 rounded-full hover:bg-white/10 transition-all">
                            Talk to Support
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}

// Simple Icon Components for clean code
function MicIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
    )
}

function EyeIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
    )
}

function BookIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg>
    )
}
