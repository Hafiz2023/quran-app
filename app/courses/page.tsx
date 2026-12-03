"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BookOpen, Star, Clock, Users, ArrowRight, ShieldCheck, Sparkles, GraduationCap, Layout, Languages, ScrollText, Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function CoursesPage() {
    const [activeFilter, setActiveFilter] = useState("All");

    const categories = ["All", "Beginner", "Intermediate", "Advanced", "Specialized"];

    const courses = [
        {
            title: "Noorani Qaida",
            slug: "noorani-qaida",
            level: "Beginner",
            desc: "The fundamental first step. Learn Arabic alphabets, pronunciation, and basic rules to build a solid foundation for Quran reading.",
            icon: <Layout className="text-emerald-400" />,
            color: "emerald",
            features: ["Arabic Alphabet", "Basic Pronunciation", "Connecting Letters"],
            duration: "3-6 Months"
        },
        {
            title: "Quran Reading",
            slug: "quran-reading",
            level: "Intermediate",
            desc: "Develop fluency in reading the Holy Quran. Focus on correct pronunciation and rhythm under the guidance of expert tutors.",
            icon: <BookOpen className="text-blue-400" />,
            color: "blue",
            features: ["Fluent Reading", "Correction of Mistakes", "Daily Practice"],
            duration: "6-12 Months"
        },
        {
            title: "Tajweed Rules",
            slug: "tajweed",
            level: "Advanced",
            desc: "Master the art of Quranic recitation. Learn the precise articulation points and rules to recite exactly as it was revealed.",
            icon: <Sparkles className="text-purple-400" />,
            color: "purple",
            features: ["Articulation Points", "Ghunnah & Madd", "Heavy & Light Letters"],
            duration: "6-9 Months"
        },
        {
            title: "Hifz (Memorization)",
            slug: "hifz",
            level: "Advanced",
            desc: "Commit the Holy Quran to heart. A structured, supportive program for full or partial memorization with regular revision.",
            icon: <Heart className="text-rose-400" />,
            color: "rose",
            features: ["Structured Plan", "Revision Techniques", "Ijazah Certification"],
            duration: "2-4 Years"
        },
        {
            title: "Arabic Language",
            slug: "arabic",
            level: "Specialized",
            desc: "Understand the language of the Quran. Learn Quranic Arabic grammar and vocabulary to comprehend the divine message directly.",
            icon: <Languages className="text-amber-400" />,
            color: "amber",
            features: ["Quranic Vocabulary", "Nahu & Sarf", "Verses Translation"],
            duration: "12+ Months"
        },
        {
            title: "Islamic Studies",
            slug: "islamic-studies",
            level: "Specialized",
            desc: "A comprehensive curriculum covering Aqeedah, Fiqh, Seerah, and Hadith to build a well-rounded Islamic character.",
            icon: <ScrollText className="text-cyan-400" />,
            color: "cyan",
            features: ["Seerah", "Fiqh of Worship", "Islamic History"],
            duration: "Flexible"
        }
    ];

    const filteredCourses = activeFilter === "All"
        ? courses
        : courses.filter(c => c.level === activeFilter);

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-slate-900 text-white">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-600/20 rounded-full blur-[120px] -mr-400 -mt-200"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px] -ml-200"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-300 text-sm font-medium mb-8 border border-emerald-500/20 backdrop-blur-sm">
                        <GraduationCap size={16} />
                        <span>Structured Learning Paths</span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-8">
                        Comprehensive <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Quranic Education</span>
                    </h1>

                    <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-12 leading-relaxed">
                        From basic alphabets to advanced memorization and Arabic studies, explore our expertly designed courses tailored for every stage of your spiritual journey.
                    </p>
                </div>
            </section>

            {/* Filter Section */}
            <section className="sticky top-20 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 py-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap justify-center gap-2">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveFilter(cat)}
                                className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 ${activeFilter === cat
                                        ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Course Grid */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredCourses.map((course, i) => (
                            <Link
                                href={`/courses/${course.slug}`}
                                key={i}
                                className="group relative bg-white rounded-[2rem] p-8 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-300 border border-slate-100 flex flex-col h-full hover:-translate-y-2"
                            >
                                <div className="absolute top-8 right-8">
                                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-colors duration-300">
                                        <ArrowRight size={20} className="-rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                                    </div>
                                </div>

                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 bg-gradient-to-br ${course.color === 'emerald' ? 'from-emerald-50 to-emerald-100' :
                                        course.color === 'blue' ? 'from-blue-50 to-blue-100' :
                                            course.color === 'purple' ? 'from-purple-50 to-purple-100' :
                                                course.color === 'rose' ? 'from-rose-50 to-rose-100' :
                                                    course.color === 'amber' ? 'from-amber-50 to-amber-100' :
                                                        'from-cyan-50 to-cyan-100'
                                    }`}>
                                    {course.icon}
                                </div>

                                <div className="mb-4">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${course.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' :
                                            course.color === 'blue' ? 'bg-blue-100 text-blue-700' :
                                                course.color === 'purple' ? 'bg-purple-100 text-purple-700' :
                                                    course.color === 'rose' ? 'bg-rose-100 text-rose-700' :
                                                        course.color === 'amber' ? 'bg-amber-100 text-amber-700' :
                                                            'bg-cyan-100 text-cyan-700'
                                        }`}>
                                        {course.level}
                                    </span>
                                    <h3 className="text-2xl font-bold text-slate-900">{course.title}</h3>
                                </div>

                                <p className="text-slate-600 mb-8 flex-grow leading-relaxed">
                                    {course.desc}
                                </p>

                                <div className="space-y-4 mb-8">
                                    {course.features.map((feature, j) => (
                                        <div key={j} className="flex items-center gap-3 text-sm text-slate-700">
                                            <div className={`p-1 rounded-full ${course.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
                                                    course.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                                                        course.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                                                            course.color === 'rose' ? 'bg-rose-100 text-rose-600' :
                                                                course.color === 'amber' ? 'bg-amber-100 text-amber-600' :
                                                                    'bg-cyan-100 text-cyan-600'
                                                }`}>
                                                <ShieldCheck size={12} />
                                            </div>
                                            {feature}
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-slate-100 pt-6 flex items-center justify-between text-slate-500 text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} />
                                        {course.duration}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users size={16} />
                                        1-on-1 Classes
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Section */}
            <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-600/20 rounded-full blur-[100px] -mr-20 -mt-20"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">Why Choose Our <br /><span className="text-emerald-400">Curriculum?</span></h2>
                            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                                Our courses are meticulously crafted by ongoing research and feedback from thousands of students. We don&apos;t just teach; we ensure you understand, retain, and apply.
                            </p>

                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 shrink-0">
                                        <GraduationCap />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg mb-1">Certified Tutors</h4>
                                        <p className="text-slate-400 text-sm">Learn from Hafiz & Qaris qualified from Al-Azhar.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-blue-400 shrink-0">
                                        <Layout />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg mb-1">Structured Progress</h4>
                                        <p className="text-slate-400 text-sm">Weekly reports and monthly assessments to track growth.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-500 rounded-3xl rotate-6 opacity-20 blur-xl"></div>
                            <img
                                src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=1000"
                                alt="Student Learning"
                                className="relative rounded-3xl shadow-2xl border border-white/10"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="max-w-5xl mx-auto px-4 text-center">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-12 md:p-16 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                        <div className="relative z-10">
                            <h2 className="text-3xl md:text-5xl font-extrabold mb-6">Not Sure Where to Start?</h2>
                            <p className="text-emerald-50 text-xl mb-10 max-w-2xl mx-auto">
                                Book a free evaluation session with one of our lead tutors to determine the best course for your level.
                            </p>
                            <Link
                                href="/book-trial"
                                className="inline-block px-10 py-4 bg-white text-emerald-700 font-bold text-lg rounded-full shadow-lg hover:bg-emerald-50 hover:scale-105 transition-all duration-300"
                            >
                                Book Free Evaluation
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
