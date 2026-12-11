"use client";

import { ArrowDownToLine, ArrowRight, Book, BookOpen, Compass, Globe, GraduationCap, Languages, Mic } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { COURSE_CATALOG } from "@/lib/constants/academy";
import { downloadFile } from "@/lib/utils/downloadFile";

const COURSE_ICONS: Record<string, React.ReactNode> = {
    "noorani-qaida": <Book className="w-6 h-6 text-white" />,
    "quran-reading": <BookOpen className="w-6 h-6 text-white" />,
    tajweed: <Mic className="w-6 h-6 text-white" />,
    "hifz-ul-quran": <GraduationCap className="w-6 h-6 text-white" />,
    tafseer: <Compass className="w-6 h-6 text-white" />,
    "quran-translation": <Languages className="w-6 h-6 text-white" />,
    "islamic-studies": <Globe className="w-6 h-6 text-white" />,
};

export default function Courses() {
    const [downloadError, setDownloadError] = useState<string | null>(null);

    const handleSyllabusDownload = async (course: (typeof COURSE_CATALOG)[number]) => {
        setDownloadError(null);
        try {
            await downloadFile(
                `/api/courses/${course.id}/syllabus`,
                `${course.slug}-syllabus.pdf`
            );
        } catch (error) {
            setDownloadError(
                error instanceof Error ? error.message : "Unable to download this syllabus."
            );
        }
    };

    return (
        <section className="py-16 sm:py-20 bg-white dark:bg-slate-950" id="courses">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 sm:mb-16">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-wide uppercase text-sm">
                        Curriculum
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
                        Comprehensive Quran &amp; Islamic Courses
                    </h2>
                    <p className="mt-4 max-w-2xl text-base sm:text-xl text-slate-500 dark:text-slate-400 mx-auto">
                        7 structured learning tracks from Noorani Qaida to Tajweed, Hifz-ul-Quran, Tafseer, and Translation.
                    </p>
                </div>

                {downloadError && (
                    <p role="alert" className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                        {downloadError}
                    </p>
                )}

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
                    {COURSE_CATALOG.map((course) => (
                        <div
                            key={course.id}
                            className="bg-emerald-50/50 dark:bg-slate-900 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-emerald-100 dark:border-slate-800 hover:border-emerald-300 flex flex-col"
                        >
                            <div className="flex items-center justify-between mb-5">
                                <div className="bg-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm">
                                    {COURSE_ICONS[course.id] ?? <BookOpen className="w-6 h-6 text-white" />}
                                </div>
                                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                    {course.level}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                                {course.title}
                            </h3>
                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 flex-1">
                                {course.shortDescription}
                            </p>
                            <div className="flex flex-col gap-2">
                                <Link
                                    href={course.href}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-colors shadow-xs w-full"
                                >
                                    View Syllabus <ArrowRight size={15} />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => void handleSyllabusDownload(course)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 px-5 py-2.5 min-h-[44px] text-sm font-semibold transition-colors hover:bg-emerald-50 dark:hover:bg-slate-800 w-full"
                                >
                                    Download PDF <ArrowDownToLine size={15} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
