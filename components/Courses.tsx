"use client";

import { Book, Globe, Mic, BookOpen } from "lucide-react";
import Link from "next/link";

export default function Courses() {
    const courses = [
        {
            title: "Noorani Qaida",
            description: "The foundation course for beginners to learn Arabic alphabets and pronunciation.",
            icon: <Book className="w-6 h-6 text-white" />,
            color: "bg-blue-500",
            bg: "bg-blue-50",
            href: "/courses/noorani-qaida",
        },
        {
            title: "Quran Reading",
            description: "Learn to read the Quran with proper Tajweed rules and correct pronunciation.",
            icon: <BookOpen className="w-6 h-6 text-white" />,
            color: "bg-emerald-500",
            bg: "bg-emerald-50",
            href: "/courses/quran-reading",
        },
        {
            title: "Hifz (Memorization)",
            description: "Commit the Holy Quran to memory with structured guidance from expert Huffaz.",
            icon: <Mic className="w-6 h-6 text-white" />,
            color: "bg-purple-500",
            bg: "bg-purple-50",
            href: "/courses/hifz",
        },
        {
            title: "Arabic Language",
            description: "Master the language of the Quran, from basic grammar to advanced conversation.",
            icon: <Globe className="w-6 h-6 text-white" />,
            color: "bg-orange-500",
            bg: "bg-orange-50",
            href: "/courses/arabic",
        },
    ];

    return (
        <section className="py-20 bg-white" id="courses">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Curriculum</span>
                    <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Popular Courses
                    </h2>
                    <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                        Structured learning paths designed for all ages and proficiency levels.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {courses.map((course, index) => (
                        <div
                            key={index}
                            className={`${course.bg} rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-transparent hover:border-gray-100`}
                        >
                            <div className={`${course.color} w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-md`}>
                                {course.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">{course.title}</h3>
                            <p className="text-gray-600 leading-relaxed mb-6">
                                {course.description}
                            </p>
                            <Link href={course.href} className="inline-flex items-center text-sm font-bold text-gray-900 hover:text-emerald-600 transition-colors">
                                View Syllabus &rarr;
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
