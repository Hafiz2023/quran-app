"use client";

import { ArrowRight, Book, BookOpen, Globe, Mic } from "lucide-react";
import Link from "next/link";

export default function Courses() {
    const courses = [
        {
            title: "Noorani Qaida",
            description: "The foundation course for beginners to learn Arabic alphabets and pronunciation.",
            icon: <Book className="w-6 h-6 text-white" />,
            href: "/courses/noorani-qaida",
        },
        {
            title: "Quran Reading",
            description: "Learn to read the Quran with proper Tajweed rules and correct pronunciation.",
            icon: <BookOpen className="w-6 h-6 text-white" />,
            href: "/courses/quran-reading",
        },
        {
            title: "Hifz (Memorization)",
            description: "Commit the Holy Quran to memory with structured guidance from expert Huffaz.",
            icon: <Mic className="w-6 h-6 text-white" />,
            href: "/courses/hifz",
        },
        {
            title: "Arabic Language",
            description: "Master the language of the Quran, from basic grammar to advanced conversation.",
            icon: <Globe className="w-6 h-6 text-white" />,
            href: "/courses/arabic",
        },
    ];

    return (
        <section className="py-16 sm:py-20 bg-white" id="courses">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 sm:mb-16">
                    <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Curriculum</span>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                        Popular Courses
                    </h2>
                    <p className="mt-4 max-w-2xl text-base sm:text-xl text-slate-500 mx-auto">
                        Structured learning paths designed for all ages and proficiency levels.
                    </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                    {courses.map((course, index) => (
                        <div
                            key={index}
                            className="bg-emerald-50/50 rounded-2xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-emerald-100 hover:border-emerald-300 flex flex-col"
                        >
                            <div className="bg-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center mb-5 shadow-sm">
                                {course.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">{course.title}</h3>
                            <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-1">
                                {course.description}
                            </p>
                            <Link
                                href={course.href}
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-colors shadow-xs w-full sm:w-auto"
                            >
                                View Syllabus <ArrowRight size={15} />
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
