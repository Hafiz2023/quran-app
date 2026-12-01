"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { Globe, MessageCircle, BookOpen, PenTool, Play, CheckCircle, ChevronDown, ChevronUp, Star, Users, Briefcase } from "lucide-react";
import { useState } from "react";

export default function ArabicPage() {
    const [open, setOpen] = useState<number | null>(0);

    const levels = [
        {
            title: "Level 1: Beginner (A1-A2)",
            desc: "Lay the foundation. Learn basic vocabulary, simple sentence structure, and essential greetings.",
            topics: ["Introduction & Greetings", "Common Daily Words", "Basic Nouns & Adjectives", "Nominal Sentences"]
        },
        {
            title: "Level 2: Intermediate (B1-B2)",
            desc: "Start communicating. Focus on verb conjugations, complex grammar, and conversational fluency.",
            topics: ["Past, Present & Future Tense", "Verb Forms (Awzan)", "Possessive Phrases (Idafah)", "Dialogue Practice"]
        },
        {
            title: "Level 3: Advanced (C1-C2)",
            desc: "Master the language. Study classical texts (Fusha), rhetoric (Balaghah), and advanced literature.",
            topics: ["Quranic Grammar (Nahw)", "Rhetoric & Style", "Poetry Analysis", "Advanced Writing"]
        }
    ];

    const features = [
        { icon: <MessageCircle size={32} className="text-orange-500" />, title: "Conversation Focus", desc: "Speak from day one. Our communicative approach gets you talking immediately." },
        { icon: <BookOpen size={32} className="text-blue-500" />, title: "Quranic Arabic", desc: "Understand the language of the Quran directly without translation." },
        { icon: <PenTool size={32} className="text-emerald-500" />, title: "Reading & Writing", desc: "Develop full literacy with exercises in reading comprehension and composition." },
    ];

    const audiences = [
        { title: "Quran Learners", icon: <BookOpen size={24} className="text-white" />, color: "bg-emerald-500" },
        { title: "Travelers", icon: <Globe size={24} className="text-white" />, color: "bg-blue-500" },
        { title: "Professionals", icon: <Briefcase size={24} className="text-white" />, color: "bg-slate-700" },
    ];

    const toggleAccordion = (index: number) => {
        setOpen(open === index ? null : index);
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-24 pb-32 overflow-hidden bg-orange-950">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]"></div>
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8 animate-in slide-in-from-left duration-700">
                            <div className="inline-flex items-center gap-2 bg-orange-900/50 text-orange-100 px-4 py-1.5 rounded-full text-sm font-semibold border border-orange-700 backdrop-blur-sm">
                                <Globe size={16} className="text-amber-400" />
                                <span>Modern Standard & Quranic Arabic</span>
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight">
                                Unlock the Language of <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-200 to-amber-400">Civilization & Faith</span>
                            </h1>

                            <p className="text-lg text-orange-100 leading-relaxed max-w-xl">
                                From understanding the Quran to navigating the Arab world. Master Arabic with our comprehensive curriculum designed for non-native speakers.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link href="/book-trial" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-orange-950 bg-white hover:bg-orange-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                                    Start Learning
                                </Link>
                                <Link href="/watch-intro" className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full text-white border border-orange-500 hover:bg-orange-900/50 transition-all duration-300 gap-2">
                                    <Play size={20} /> Watch Intro
                                </Link>
                            </div>
                        </div>

                        <div className="relative hidden lg:block animate-in slide-in-from-right duration-700">
                            <div className="absolute top-10 -left-10 w-full h-full bg-orange-600 rounded-full -z-10 opacity-20 blur-3xl"></div>
                            <div className="relative z-10 grid grid-cols-2 gap-4">
                                <div className="space-y-4 mt-8">
                                    <div className="bg-white p-6 rounded-2xl shadow-xl transform rotate-2">
                                        <span className="text-5xl font-serif text-orange-600 mb-2 block">سَلام</span>
                                        <p className="text-gray-500 font-bold">Salaam</p>
                                        <p className="text-xs text-gray-400">Peace / Hello</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-2xl shadow-xl transform -rotate-1">
                                        <span className="text-5xl font-serif text-emerald-600 mb-2 block">إقْرَأ</span>
                                        <p className="text-gray-500 font-bold">Iqra</p>
                                        <p className="text-xs text-gray-400">Read</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="bg-white p-6 rounded-2xl shadow-xl transform -rotate-3">
                                        <span className="text-5xl font-serif text-blue-600 mb-2 block">كِتَاب</span>
                                        <p className="text-gray-500 font-bold">Kitaab</p>
                                        <p className="text-xs text-gray-400">Book</p>
                                    </div>
                                    <div className="bg-orange-600 p-6 rounded-2xl shadow-xl transform rotate-1 text-white">
                                        <span className="text-3xl font-bold mb-2 block">10k+</span>
                                        <p className="text-orange-100 text-sm">Students Learning Arabic</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-gray-900">A Complete Language Program</h2>
                        <p className="mt-4 text-lg text-gray-500">We cover reading, writing, listening, and speaking skills.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 text-center group">
                                <div className="w-20 h-20 mx-auto bg-slate-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Curriculum Section */}
            <section className="py-20 bg-orange-50/50">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="text-orange-600 font-bold tracking-wide uppercase text-sm">Syllabus</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-gray-900">From Alphabets to Eloquence</h2>
                    </div>

                    <div className="space-y-6">
                        {levels.map((level, index) => (
                            <div key={index} className="border border-gray-200 rounded-3xl overflow-hidden bg-white hover:border-orange-300 transition-colors shadow-sm">
                                <button
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-8 text-left focus:outline-none"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl transition-colors ${open === index ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700'}`}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h3 className={`font-bold text-xl mb-1 ${open === index ? 'text-orange-700' : 'text-gray-900'}`}>{level.title}</h3>
                                            <p className="text-gray-500 text-sm hidden sm:block">{level.desc}</p>
                                        </div>
                                    </div>
                                    {open === index ? <ChevronUp className="text-orange-600" /> : <ChevronDown className="text-gray-400" />}
                                </button>

                                <div className={`overflow-hidden transition-all duration-300 ${open === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="p-8 pt-0 pl-24 bg-gray-50/30">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            {level.topics.map((topic, i) => (
                                                <div key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                                                    <CheckCircle size={18} className="text-orange-500 shrink-0" />
                                                    {topic}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Who is it for? */}
            <section className="py-20 bg-white">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12">Who is this course for?</h2>
                    <div className="flex flex-wrap justify-center gap-6">
                        {audiences.map((target, i) => (
                            <div key={i} className="flex items-center gap-3 bg-gray-50 px-6 py-4 rounded-xl hover:bg-white hover:shadow-md border border-gray-100 transition-all cursor-default">
                                <div className={`w-10 h-10 ${target.color} rounded-full flex items-center justify-center shadow-md`}>
                                    {target.icon}
                                </div>
                                <span className="font-bold text-gray-800 text-lg">{target.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-orange-950 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Speak Arabic with Confidence</h2>
                    <p className="text-orange-200 text-xl mb-10 max-w-2xl mx-auto">
                        Whether for work, travel, or understanding the Quran, we have the right tutor for you.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/book-trial" className="bg-white text-orange-950 font-bold py-4 px-10 rounded-full hover:bg-orange-50 transition-all shadow-xl hover:-translate-y-1">
                            Book Free Trial
                        </Link>
                        <Link href="/support" className="bg-transparent border-2 border-orange-400 text-orange-100 font-bold py-4 px-10 rounded-full hover:bg-orange-900/50 transition-all">
                            Talk to Support
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
