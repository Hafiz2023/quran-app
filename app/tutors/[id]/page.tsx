"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Star, MapPin, CheckCircle, Globe, Award, Book, Clock, Video, User } from "lucide-react";
import Link from "next/link";

export default function TutorProfilePage() {
    const params = useParams();
    const id = params.id;
    const [tutor, setTutor] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulating data fetching - in real app would get by ID from API or array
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
                bio: "Certified Quran teacher with Ijazah in Hafs from Asim. 10 years of experience teaching non-Arabic speakers. I have helped over 200 students complete their Hifz journey.",
                languages: ["Arabic (Native)", "English (Advanced)"],
                experience: "10 Years",
                students: 350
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
                languages: ["Urdu (Native)", "English (Intermediate)"],
                experience: "5 Years",
                students: 120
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
                languages: ["Arabic (Native)", "English (Fluent)"],
                experience: "15 Years",
                students: "500+"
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
                languages: ["English (Native)"],
                experience: "4 Years",
                students: 80
            }
        ];

        // Find tutor or use default if not found (for demo resilience)
        const found = staticTutors.find(t => t.id.toString() === id) || staticTutors[0];
        setTutor(found);
        setLoading(false);
    }, [id]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!tutor) return <div className="min-h-screen flex items-center justify-center">Tutor not found</div>;

    return (
        <main className="min-h-screen bg-slate-50 font-sans">
            <Navbar />

            <div className="bg-emerald-600 h-64 w-full relative">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-8 relative z-10">
                    <Link href="/tutors" className="absolute top-8 left-4 sm:left-8 text-white/80 hover:text-white flex items-center gap-2 bg-black/20 rounded-full px-4 py-2 backdrop-blur-sm transition-colors">
                        &larr; Back to Tutors
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-20 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 text-center">
                            <div className="w-32 h-32 mx-auto bg-emerald-100 rounded-full flex items-center justify-center text-4xl font-bold text-emerald-700 border-4 border-white shadow-md mb-4">
                                {tutor.name.charAt(0)}
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2 flex-wrap">
                                {tutor.name}
                                <CheckCircle size={20} className="text-blue-500 fill-blue-50" />
                            </h1>
                            <div className="text-gray-500 mb-6 flex items-center justify-center gap-2">
                                <span className="text-2xl">{tutor.flag}</span> {tutor.country}
                            </div>

                            <div className="flex justify-center gap-4 mb-8">
                                <div className="text-center px-4 py-2 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-1 font-bold text-gray-900 justify-center">
                                        <Star size={16} className="text-amber-500 fill-amber-500" /> {tutor.rating}
                                    </div>
                                    <div className="text-xs text-gray-500">Rating</div>
                                </div>
                                <div className="text-center px-4 py-2 bg-gray-50 rounded-lg">
                                    <div className="font-bold text-gray-900">{tutor.experience || '5+ Years'}</div>
                                    <div className="text-xs text-gray-500">Experience</div>
                                </div>
                                <div className="text-center px-4 py-2 bg-gray-50 rounded-lg">
                                    <div className="font-bold text-gray-900">{tutor.students || '100+'}</div>
                                    <div className="text-xs text-gray-500">Students</div>
                                </div>
                            </div>

                            <Link
                                href={`/contact?subject=Trial Lesson with ${tutor.name}`}
                                className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 mb-4 block"
                            >
                                Book Trial Lesson
                            </Link>
                            <Link
                                href={`/contact?subject=Message for ${tutor.name}`}
                                className="w-full bg-white text-emerald-600 font-bold py-3 rounded-xl hover:bg-emerald-50 transition-colors border-2 border-emerald-600 block"
                            >
                                Send Message
                            </Link>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">Details</h3>
                            <ul className="space-y-4 text-sm">
                                <li className="flex justify-between border-b border-gray-50 pb-2">
                                    <span className="text-gray-500 flex items-center gap-2"><Globe size={16} /> Languages</span>
                                    <span className="font-medium text-right">{tutor.languages?.join(", ") || "English, Arabic"}</span>
                                </li>
                                <li className="flex justify-between border-b border-gray-50 pb-2">
                                    <span className="text-gray-500 flex items-center gap-2"><Clock size={16} /> Hourly Rate</span>
                                    <span className="font-medium text-emerald-600 text-lg">{tutor.rate}</span>
                                </li>
                                <li className="flex justify-between border-b border-gray-50 pb-2">
                                    <span className="text-gray-500 flex items-center gap-2"><Video size={16} /> Platform</span>
                                    <span className="font-medium">Zoom, Google Meet</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <User size={20} className="text-emerald-500" /> About Me
                            </h2>
                            <p className="text-gray-600 leading-relaxed text-lg mb-6">
                                {tutor.bio}
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                As a dedicated Quran teacher, I focus on Tajweed and proper pronunciation (Makharij). My teaching style is patient and tailored to each student's pace and ability. Whether you are a beginner looking to learn Norani Qaida or an advanced student seeking Ijazah, I am here to guide you.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Book size={20} className="text-emerald-500" /> Subjects
                            </h2>
                            <div className="flex flex-wrap gap-3">
                                {tutor.subjects?.map((sub: string) => (
                                    <span key={sub} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-medium">
                                        {sub}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Award size={20} className="text-emerald-500" /> Reviews
                            </h2>
                            <div className="space-y-6">
                                {[1, 2].map((i) => (
                                    <div key={i} className="border-b border-gray-50 last:border-0 pb-6 last:pb-0">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="font-bold text-gray-900">Student Name</div>
                                            <div className="flex text-amber-500">
                                                {[...Array(5)].map((_, j) => <Star key={j} size={14} fill="currentColor" />)}
                                            </div>
                                        </div>
                                        <p className="text-gray-600 text-sm">
                                            "Excellent tutor! Very patient and knowledgeable. My recitation has improved significantly in just a few weeks. Highly recommended."
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </main>
    );
}
