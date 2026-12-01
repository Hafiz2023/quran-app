"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Star, MapPin, CheckCircle, Search, Filter } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function TutorsPage() {
    const [tutors, setTutors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real app, this would fetch from API
        // For now, using the static data + potentially API data if implemented publicly
        // Simulating the data from TutorList for consistency
        const staticTutors = [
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
            {
                id: 5,
                name: "Hafiz Usman",
                country: "Turkey",
                flag: "🇹🇷",
                rating: 4.9,
                reviews: 45,
                rate: "$10/hr",
                subjects: ["Hifz", "Tajweed"],
                bio: "Specialist in Hifz revision and memorization techniques. Ijazah in 10 Qira'at.",
            },
            {
                id: 6,
                name: "Ustadha Aisha",
                country: "USA",
                flag: "🇺🇸",
                rating: 5.0,
                reviews: 32,
                rate: "$18/hr",
                subjects: ["Arabic", "Quran"],
                bio: "American-born certified tutor helping students connect with the Quran in a language they understand.",
            }
        ];
        setTutors(staticTutors);
        setLoading(false);
    }, []);

    return (
        <main className="min-h-screen bg-slate-50 font-sans">
            <Navbar />
            <PageHeader
                title="Find Your Perfect Tutor"
                description="Connect with certified Quran teachers from around the world."
                backgroundImage="https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=2000"
            />

            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Filters & Search */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search by name, subject, or country..."
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            />
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
                            <select className="px-4 py-2.5 border border-gray-200 rounded-xl bg-white text-gray-600 focus:outline-none focus:border-emerald-500">
                                <option>All Subjects</option>
                                <option>Tajweed</option>
                                <option>Hifz</option>
                                <option>Arabic</option>
                            </select>
                            <select className="px-4 py-2.5 border border-gray-200 rounded-xl bg-white text-gray-600 focus:outline-none focus:border-emerald-500">
                                <option>Price: All</option>
                                <option>Under $10/hr</option>
                                <option>$10 - $20/hr</option>
                                <option>Above $20/hr</option>
                            </select>
                        </div>
                    </div>

                    {/* Tutor Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                                        {tutor.subjects.map((subject: string) => (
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
            <Footer />
        </main>
    );
}
