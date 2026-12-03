"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, Book, CheckCircle, Clock, Globe, Star, User, Video } from "lucide-react";
import Link from "next/link";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { PublicTutorView } from "@/lib/services/tutorService";

export default function TutorProfilePage() {
    const params = useParams();
    const id = String(params.id ?? "");
    const [tutor, setTutor] = useState<PublicTutorView | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await fetchWithTimeout("/api/tutors/public");
                if (res.ok && active) {
                    const list: PublicTutorView[] = await res.json();
                    const found = list.find((t) => String(t.id) === id) ?? list[0] ?? null;
                    setTutor(found);
                }
            } finally {
                if (active) setLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, [id]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading tutor profile...</div>;
    if (!tutor) return <div className="min-h-screen flex items-center justify-center">Tutor not found.</div>;

    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
            <Navbar />

            <div className="bg-emerald-700 h-56 w-full relative">
                <div className="absolute inset-0 bg-black/20" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-8 relative z-10">
                    <Link
                        href="/tutors"
                        className="absolute top-8 left-4 sm:left-8 text-white/90 hover:text-white flex items-center gap-2 bg-black/25 rounded-full px-4 py-2 backdrop-blur-sm transition-colors text-sm font-semibold"
                    >
                        &larr; Back to Tutors
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 pb-20 relative z-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-800 space-y-5">
                            <div className="w-20 h-20 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-3xl font-bold text-emerald-700 dark:text-emerald-300">
                                {tutor.name.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold flex items-center gap-2">
                                    {tutor.name}
                                    <CheckCircle size={18} className="text-emerald-600" />
                                </h1>
                                <p className="text-sm text-slate-500 mt-1">{tutor.country}</p>
                            </div>
                            <div className="flex items-center justify-between text-sm border-y border-slate-100 dark:border-slate-800 py-3">
                                <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                                    <Star size={16} fill="currentColor" /> {tutor.rating.toFixed(1)}
                                </span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    ${tutor.hourlyRate}/hr
                                </span>
                            </div>
                            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                                <div className="flex items-center gap-2">
                                    <Award size={14} className="text-amber-500" /> {tutor.qualifications}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Globe size={14} className="text-emerald-600" /> {tutor.languages.join(", ")}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock size={14} className="text-emerald-600" /> {tutor.experienceYears}+ years experience
                                </div>
                            </div>
                            <Link
                                href={`/book-trial?tutorId=${tutor.id}`}
                                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"
                            >
                                <Video size={16} /> Book Trial Class
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <User size={20} className="text-emerald-500" /> About Me
                            </h2>
                            <p className="text-gray-600 dark:text-slate-300 leading-relaxed text-base mb-4">
                                {tutor.bio}
                            </p>
                            <p className="text-gray-600 dark:text-slate-400 leading-relaxed text-sm">
                                My teaching approach is structured, encouraging, and adapted to each student&apos;s pace and goals—whether starting Noorani Qaida or perfecting Tajweed and Hifz-ul-Quran.
                            </p>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Book size={20} className="text-emerald-500" /> Courses &amp; Available Slots
                            </h2>
                            <div className="flex flex-wrap gap-2 mb-5">
                                {tutor.subjects.map((sub) => (
                                    <span key={sub} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-lg font-medium text-sm">
                                        {sub}
                                    </span>
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {tutor.availabilitySlots.map((slot) => (
                                    <span key={slot} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold">
                                        {slot}
                                    </span>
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
