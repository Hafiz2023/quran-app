"use client";

import { Star, MapPin, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function TutorList() {
    const tutors = [
        {
            id: 1,
            name: "Sheikh Abdullah",
            country: "Egypt",
            flag: "🇪🇬",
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
            rating: 4.8,
            reviews: 56,
            rate: "$15/hr",
            subjects: ["Islamic Studies", "Quran"],
            bio: "Native English speaker making Quran learning accessible for western students. Focusing on understanding and reflection.",
        },
    ];

    return (
        <section className="py-24 bg-slate-50 relative overflow-hidden" id="tutors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div className="max-w-2xl">
                        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl mb-4">
                            Meet Our Expert Tutors
                        </h2>
                        <p className="text-xl text-gray-600">
                            Browse through profiles, watch introduction videos, and find the perfect match for your learning style.
                        </p>
                    </div>
                    <Link href="/tutors" className="text-emerald-600 font-bold hover:text-emerald-700 hover:underline underline-offset-4 decoration-2">
                        View All Tutors &rarr;
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tutors.map((tutor) => (
                        <div
                            key={tutor.id}
                            className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group"
                        >
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-2xl font-bold text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                                        {tutor.name.charAt(0)}
                                    </div>
                                    <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded text-sm text-yellow-700 font-medium">
                                        <Star size={14} className="fill-current" />
                                        {tutor.rating}
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    {tutor.name}
                                    <CheckCircle size={16} className="text-blue-500 fill-blue-50" />
                                </h3>
                                <div className="text-sm text-gray-500 mb-3 flex items-center gap-2">
                                    <span className="text-lg">{tutor.flag}</span> {tutor.country}
                                </div>

                                <p className="text-gray-600 text-sm line-clamp-3 mb-4 min-h-[60px]">
                                    {tutor.bio}
                                </p>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {tutor.subjects.map((subject) => (
                                        <span
                                            key={subject}
                                            className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full"
                                        >
                                            {subject}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div>
                                        <span className="text-xs text-gray-500 block">Starting at</span>
                                        <span className="text-emerald-600 font-bold text-lg">{tutor.rate}</span>
                                    </div>
                                    <Link
                                        href={`/tutors/${tutor.id}`}
                                        className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-bold hover:bg-emerald-600 hover:text-white transition-all"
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
