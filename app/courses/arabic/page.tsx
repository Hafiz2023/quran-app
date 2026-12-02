"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { COURSE_VIDEOS, CourseVideoGallery } from "@/components/CourseVideoGallery";
import Image from "next/image";
import Link from "next/link";
import {
    BookOpen,
    Briefcase,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    Globe,
    MessageCircle,
    PenTool,
    Play,
} from "lucide-react";
import { useState } from "react";

export default function ArabicPage() {
    const [open, setOpen] = useState<number | null>(0);

    const levels = [
        {
            title: "Level 1: Beginner (A1-A2)",
            desc: "Lay the foundation. Learn basic vocabulary, simple sentence structure, and essential greetings.",
            topics: [
                "Introduction & Greetings",
                "Common Daily Words",
                "Basic Nouns & Adjectives",
                "Nominal Sentences",
            ],
        },
        {
            title: "Level 2: Intermediate (B1-B2)",
            desc: "Start communicating. Focus on verb conjugations, complex grammar, and conversational fluency.",
            topics: [
                "Past, Present & Future Tense",
                "Verb Forms (Awzan)",
                "Possessive Phrases (Idafah)",
                "Dialogue Practice",
            ],
        },
        {
            title: "Level 3: Advanced (C1-C2)",
            desc: "Master the language. Study classical texts (Fusha), rhetoric (Balaghah), and advanced literature.",
            topics: [
                "Quranic Grammar (Nahw)",
                "Rhetoric & Style",
                "Poetry Analysis",
                "Advanced Writing",
            ],
        },
    ];

    const features = [
        {
            icon: <MessageCircle size={30} className="text-emerald-600" />,
            title: "Conversation Focus",
            desc: "Speak from day one. Our communicative approach gets you talking immediately.",
        },
        {
            icon: <BookOpen size={30} className="text-emerald-600" />,
            title: "Quranic Arabic",
            desc: "Understand the language of the Quran directly without translation.",
        },
        {
            icon: <PenTool size={30} className="text-emerald-600" />,
            title: "Reading & Writing",
            desc: "Develop full literacy with exercises in reading comprehension and composition.",
        },
    ];

    const audiences = [
        { title: "Quran Learners", icon: <BookOpen size={22} className="text-white" />, color: "bg-emerald-600" },
        { title: "Travelers", icon: <Globe size={22} className="text-white" />, color: "bg-emerald-700" },
        { title: "Professionals", icon: <Briefcase size={22} className="text-white" />, color: "bg-emerald-800" },
    ];

    const toggleAccordion = (index: number) => {
        setOpen(open === index ? null : index);
    };

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
            <Navbar />

            {/* Hero Section (Unified Emerald Green) */}
            <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-28 overflow-hidden bg-emerald-900">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />
                <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-28 bg-gradient-to-t from-slate-50 to-transparent z-10" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
                        <div className="space-y-6 sm:space-y-8 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 bg-emerald-800/60 text-emerald-100 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border border-emerald-700 backdrop-blur-sm">
                                <Globe size={16} className="text-emerald-300" />
                                <span>Modern Standard &amp; Quranic Arabic</span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
                                Unlock the Language of <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-300">
                                    Civilization &amp; Faith
                                </span>
                            </h1>

                            <p className="text-base sm:text-lg text-emerald-100 leading-relaxed max-w-xl mx-auto lg:mx-0">
                                From understanding the Quran to navigating the Arab world. Master Arabic with our comprehensive curriculum designed for non-native speakers.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                                <Link
                                    href="/book-trial"
                                    className="inline-flex justify-center items-center px-8 py-3.5 min-h-[48px] text-sm sm:text-base font-bold rounded-full text-emerald-900 bg-white hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl w-full sm:w-auto"
                                >
                                    Start Learning
                                </Link>
                                <Link
                                    href="#arabic-videos"
                                    className="inline-flex justify-center items-center px-8 py-3.5 min-h-[48px] text-sm sm:text-base font-bold rounded-full text-white border border-emerald-400 hover:bg-emerald-800/60 transition-all duration-300 gap-2 w-full sm:w-auto"
                                >
                                    <Play size={18} /> Watch Sample Videos
                                </Link>
                            </div>
                        </div>

                        <div className="relative space-y-4">
                            <div className="relative bg-white rounded-3xl p-2 shadow-2xl border border-emerald-100 overflow-hidden">
                                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/course-arabic.jpg"
                                        alt="Classical Arabic calligraphy notebook and study book"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-md border border-emerald-100 text-center">
                                    <span className="text-2xl sm:text-3xl font-serif text-emerald-700 block">سَلام</span>
                                    <p className="text-slate-700 font-bold text-xs mt-1">Salaam</p>
                                </div>
                                <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-md border border-emerald-100 text-center">
                                    <span className="text-2xl sm:text-3xl font-serif text-emerald-600 block">إقْرَأ</span>
                                    <p className="text-slate-700 font-bold text-xs mt-1">Iqra</p>
                                </div>
                                <div className="bg-emerald-600 p-3.5 sm:p-4 rounded-2xl shadow-md text-white text-center flex flex-col justify-center">
                                    <span className="text-xl sm:text-2xl font-bold block">10k+</span>
                                    <p className="text-emerald-100 text-[11px]">Arabic Learners</p>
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
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Program Highlights</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-slate-900">A Complete Language Program</h2>
                        <p className="mt-4 text-lg text-slate-500">We cover reading, writing, listening, and speaking skills.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className="bg-white p-8 rounded-2xl shadow-xs border border-slate-200/80 hover:border-emerald-300 hover:shadow-lg transition-all duration-300 text-center group"
                            >
                                <div className="w-16 h-16 mx-auto bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                <p className="text-slate-600 leading-relaxed text-sm">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Curriculum Section */}
            <section className="py-20 bg-emerald-50/60 border-y border-emerald-100">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Syllabus</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-slate-900">From Alphabets to Eloquence</h2>
                    </div>

                    <div className="space-y-5">
                        {levels.map((level, index) => (
                            <div
                                key={index}
                                className="border border-slate-200 rounded-3xl overflow-hidden bg-white hover:border-emerald-300 transition-colors shadow-xs"
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-7 text-left focus:outline-none cursor-pointer"
                                >
                                    <div className="flex items-center gap-5">
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl transition-colors ${
                                                open === index
                                                    ? "bg-emerald-600 text-white"
                                                    : "bg-emerald-50 text-emerald-700"
                                            }`}
                                        >
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h3
                                                className={`font-bold text-xl mb-1 ${
                                                    open === index ? "text-emerald-700" : "text-slate-900"
                                                }`}
                                            >
                                                {level.title}
                                            </h3>
                                            <p className="text-slate-500 text-sm hidden sm:block">{level.desc}</p>
                                        </div>
                                    </div>
                                    {open === index ? (
                                        <ChevronUp className="text-emerald-600 shrink-0" />
                                    ) : (
                                        <ChevronDown className="text-slate-400 shrink-0" />
                                    )}
                                </button>

                                <div
                                    className={`overflow-hidden transition-all duration-300 ${
                                        open === index ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                                    }`}
                                >
                                    <div className="p-5 pt-0 sm:p-7 sm:pt-0 sm:pl-24 bg-slate-50/40">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            {level.topics.map((topic, i) => (
                                                <div key={i} className="flex items-center gap-3 text-slate-700 font-medium text-sm">
                                                    <CheckCircle size={18} className="text-emerald-600 shrink-0" />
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
                    <h2 className="text-3xl font-bold text-slate-900 mb-10">Who is this course for?</h2>
                    <div className="flex flex-wrap justify-center gap-6">
                        {audiences.map((target, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 bg-emerald-50/60 px-6 py-4 rounded-2xl hover:bg-white hover:shadow-md border border-emerald-100 transition-all cursor-default"
                            >
                                <div className={`w-10 h-10 ${target.color} rounded-full flex items-center justify-center shadow-xs`}>
                                    {target.icon}
                                </div>
                                <span className="font-bold text-slate-800 text-lg">{target.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Arabic Video Lessons */}
            <CourseVideoGallery
                sectionId="arabic-videos"
                videos={COURSE_VIDEOS.filter((v) => v.category === "arabic")}
                heading="Watch Arabic Sample Lessons"
                subheading="Preview beginner Arabic alphabet and reading lessons before starting your 1-on-1 course."
            />

            {/* CTA */}
            <section className="bg-emerald-900 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">
                        Speak Arabic with Confidence
                    </h2>
                    <p className="text-emerald-100 text-xl mb-10 max-w-2xl mx-auto">
                        Whether for work, travel, or understanding the Quran, we have the right tutor for you.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/book-trial"
                            className="bg-white text-emerald-900 font-bold py-4 px-10 rounded-full hover:bg-emerald-50 transition-all shadow-xl hover:-translate-y-0.5"
                        >
                            Book Free Trial
                        </Link>
                        <Link
                            href="/support"
                            className="bg-transparent border-2 border-emerald-400 text-emerald-100 font-bold py-4 px-10 rounded-full hover:bg-emerald-800/60 transition-all"
                        >
                            Talk to Support
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
