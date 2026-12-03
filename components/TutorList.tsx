"use client";

import Image from "next/image";
import { Star, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function TutorList() {
    const tutors = [
        {
            id: 1,
            name: "Sheikh Abdullah",
            country: "Egypt",
            flag: "🇪🇬",
            image: "/images/tutor-ahmed.jpg",
            rating: 5.0,
            reviews: 124,
            rate: "$8/hr",
            subjects: ["Tajweed", "Hifz", "Arabic"],
            bio: "Certified Quran teacher with Ijazah in Hafs from Asim. 10 years of experience teaching non-Arabic speakers.",
        },
        {
            id: 2,
            name: "Ustadha Maryam",
            country: "Pakistan",
            flag: "🇵🇰",
            image: "/images/tutor-maryam.jpg",
            rating: 4.9,
            reviews: 89,
            rate: "$6/hr",
            subjects: ["Recitation", "Norani Qaida"],
            bio: "Patient and experienced female tutor specializing in teaching children and beginners. Hafiza of the Holy Quran.",
        },
        {
            id: 3,
            name: "Qari Ibrahim",
            country: "Saudi Arabia",
            flag: "🇸🇦",
            image: "/images/tutor-ibrahim.jpg",
            rating: 5.0,
            reviews: 210,
            rate: "$12/hr",
            subjects: ["Advanced Tajweed", "Maqamat"],
            bio: "Expert in Maqamat and advanced Tajweed rules. Graduate of Islamic University of Madinah.",
        },
        {
            id: 4,
            name: "Sister Fatima",
            country: "UK",
            flag: "🇬🇧",
            image: "/images/hero-student-session.jpg",
            rating: 4.8,
            reviews: 56,
            rate: "$15/hr",
            subjects: ["Islamic Studies", "Quran"],
            bio: "Native English speaker making Quran learning accessible for western students. Focusing on understanding and reflection.",
        },
    ];

    return (
        <section className="py-16 sm:py-24 bg-slate-50/70 dark:bg-[#0c1713] relative overflow-hidden" id="tutors">
            <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 sm:mb-12 gap-4 sm:gap-6">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl mb-3 sm:mb-4">
                            Meet Our Expert Tutors
                        </h2>
                        <p className="text-base sm:text-xl text-slate-600 dark:text-slate-400">
                            Browse through profiles, watch introduction videos, and find the perfect match for your learning style.
                        </p>
                    </div>
                    <Link
                        href="/tutors"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 min-h-[44px] text-sm font-bold transition-all active:scale-[0.98] shrink-0 w-full sm:w-auto shadow-sm"
                    >
                        View All Tutors &rarr;
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tutors.map((tutor) => (
                        <div
                            key={tutor.id}
                            className="bg-card text-card-foreground rounded-2xl shadow-sm qutor-card-hover border border-border overflow-hidden group flex flex-col"
                        >
                            <div className="relative h-44 w-full overflow-hidden bg-emerald-50 dark:bg-emerald-950">
                                <Image
                                    src={tutor.image}
                                    alt={tutor.name}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                                <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs text-amber-700 dark:text-amber-300 font-bold shadow-xs">
                                    <Star size={13} className="fill-amber-400 text-amber-400" />
                                    {tutor.rating.toFixed(1)}
                                </div>
                            </div>

                            <div className="p-5 sm:p-6 flex-1 flex flex-col">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                                    {tutor.name}
                                    <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 fill-emerald-50 dark:fill-emerald-950 shrink-0" />
                                </h3>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                                    <span className="text-lg">{tutor.flag}</span> {tutor.country}
                                </div>

                                <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-4 flex-1">
                                    {tutor.bio}
                                </p>

                                <div className="flex flex-wrap gap-1.5 mb-5">
                                    {tutor.subjects.map((subject) => (
                                        <span
                                            key={subject}
                                            className="text-xs font-medium px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 rounded-full"
                                        >
                                            {subject}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                                    <div>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 block">Starting at</span>
                                        <span className="text-emerald-600 dark:text-emerald-400 font-bold text-lg tabular-nums">{tutor.rate}</span>
                                    </div>
                                    <Link
                                        href={`/tutors/${tutor.id}`}
                                        className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] bg-emerald-600 text-white rounded-full text-sm font-semibold hover:bg-emerald-700 transition-all active:scale-[0.98] shadow-xs"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
