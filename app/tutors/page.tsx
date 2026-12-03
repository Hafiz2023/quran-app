"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { Star, MapPin, CheckCircle, Search, Languages, Award } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ACADEMY_COURSES, TEACHING_LANGUAGES } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { PublicTutorView } from "@/lib/services/tutorService";

export default function TutorsPage() {
    const [tutors, setTutors] = useState<PublicTutorView[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [languageFilter, setLanguageFilter] = useState("All");
    const [priceFilter, setPriceFilter] = useState("All");

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetchWithTimeout("/api/tutors/public");
                if (res.ok) {
                    const data: PublicTutorView[] = await res.json();
                    setTutors(Array.isArray(data) ? data : []);
                }
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, []);

    const filteredTutors = useMemo(() => {
        return tutors.filter((t) => {
            if (search.trim()) {
                const q = search.toLowerCase().trim();
                const matchesSearch =
                    t.name.toLowerCase().includes(q) ||
                    t.country.toLowerCase().includes(q) ||
                    t.qualifications.toLowerCase().includes(q) ||
                    t.subjects.some((s) => s.toLowerCase().includes(q));
                if (!matchesSearch) return false;
            }
            if (subjectFilter !== "All") {
                const matchesSubject =
                    t.subjects.some((s) => s.toLowerCase().includes(subjectFilter.toLowerCase())) ||
                    (t.courses ?? "").toLowerCase().includes(subjectFilter.toLowerCase());
                if (!matchesSubject) return false;
            }
            if (languageFilter !== "All") {
                if (!t.languages.some((l) => l.toLowerCase() === languageFilter.toLowerCase())) {
                    return false;
                }
            }
            if (priceFilter === "under12" && t.hourlyRate >= 12) return false;
            if (priceFilter === "12to20" && (t.hourlyRate < 12 || t.hourlyRate > 20)) return false;
            if (priceFilter === "over20" && t.hourlyRate <= 20) return false;
            return true;
        });
    }, [tutors, search, subjectFilter, languageFilter, priceFilter]);

    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
            <Navbar />
            <PageHeader
                title="Find Your Verified Quran Tutor"
                description="Browse certified Ijazah holders and Huffaz by course, language, experience, and availability."
                backgroundImage="https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=2000"
            />

            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-gray-200/80 dark:border-slate-800 mb-8 grid md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-1">
                            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search tutor, country, Ijazah..."
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            />
                        </div>
                        <select
                            value={subjectFilter}
                            onChange={(e) => setSubjectFilter(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm text-gray-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                        >
                            <option value="All">All Courses</option>
                            {ACADEMY_COURSES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <select
                            value={languageFilter}
                            onChange={(e) => setLanguageFilter(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm text-gray-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                        >
                            <option value="All">All Languages</option>
                            {TEACHING_LANGUAGES.map((l) => (
                                <option key={l} value={l}>{l}</option>
                            ))}
                        </select>
                        <select
                            value={priceFilter}
                            onChange={(e) => setPriceFilter(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm text-gray-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
                        >
                            <option value="All">Hourly Rate: All</option>
                            <option value="under12">Under $12/hr</option>
                            <option value="12to20">$12 - $20/hr</option>
                            <option value="over20">Above $20/hr</option>
                        </select>
                    </div>

                    {loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map((n) => (
                                <div key={n} className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                            ))}
                        </div>
                    ) : filteredTutors.length === 0 ? (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
                            <p className="font-bold text-slate-800 dark:text-white">No matching tutors found.</p>
                            <p className="text-sm text-slate-500 mt-1">Try broadening your filters or book with Smart Auto-Assign.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredTutors.map((tutor) => (
                                <div
                                    key={tutor.id}
                                    className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-slate-800 overflow-hidden group flex flex-col justify-between"
                                >
                                    <div className="p-6 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-xl font-bold text-emerald-700 dark:text-emerald-300 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                                {tutor.name.charAt(0)}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                                                    <Star size={13} className="fill-current" />
                                                    {tutor.rating.toFixed(1)}
                                                </span>
                                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                                                    ${tutor.hourlyRate}/hr
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                {tutor.name}
                                                {tutor.verificationStatus === "Verified" && (
                                                    <CheckCircle size={16} className="text-emerald-600 shrink-0" />
                                                )}
                                            </h3>
                                            <div className="text-xs text-gray-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin size={13} /> {tutor.country}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Award size={13} className="text-amber-500" /> {tutor.experienceYears}+ yrs
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Languages size={13} /> {tutor.languages.join(", ")}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                            {tutor.qualifications}
                                        </p>

                                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                                            {tutor.bio}
                                        </p>

                                        <div className="flex flex-wrap gap-1.5">
                                            {tutor.subjects.map((sub) => (
                                                <span
                                                    key={sub}
                                                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                                                >
                                                    {sub}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                            {tutor.isAvailable ? "Available Now" : "Schedule Limited"}
                                        </span>
                                        <Link
                                            href={`/book-trial?tutorId=${tutor.id}`}
                                            className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition-colors"
                                        >
                                            Book Tutor
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
            <Footer />
        </main>
    );
}
