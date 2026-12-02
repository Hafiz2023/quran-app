"use client";

import { ExternalLink, PlayCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export interface CourseVideoItem {
    id: string;
    youtubeId: string;
    title: string;
    category: "arabic" | "hifz" | "noorani-qaida";
    duration: string;
    description: string;
}

export const COURSE_VIDEOS: CourseVideoItem[] = [
    {
        id: "arabic-1",
        youtubeId: "C4gb2GnVoPQ",
        title: "Beginners Arabic — Lesson 01: Arabic Alphabet",
        category: "arabic",
        duration: "Lesson 1",
        description: "Core Arabic alphabet, pronunciation fundamentals, and letter recognition.",
    },
    {
        id: "arabic-2",
        youtubeId: "c-7SVieC_04",
        title: "How to Read Arabic — Letter Forms & Sounds",
        category: "arabic",
        duration: "Lesson 2",
        description: "Letter sounds, positional forms, and joining letters into your first Arabic words.",
    },
    {
        id: "hifz-1",
        youtubeId: "y15xgg5uVB4",
        title: "Step-by-Step Hifz Guide — Memorize the Quran",
        category: "hifz",
        duration: "Hifz Guide",
        description: "Structured daily memorization routine covering Sabaq, Sabaqi, and Manzil.",
    },
    {
        id: "hifz-2",
        youtubeId: "sHNaxHI8Xr4",
        title: "Proven Hifz Retention Method",
        category: "hifz",
        duration: "Methodology",
        description: "Active recall, audio repetition, and bridging techniques for lasting retention.",
    },
    {
        id: "qaida-1",
        youtubeId: "9_Llg1-GYcU",
        title: "Complete Noorani Qaida Lesson 1 (Takhti 1)",
        category: "noorani-qaida",
        duration: "Takhti 1",
        description: "Step-by-step Makharij articulation points for kids and adult beginners.",
    },
    {
        id: "qaida-2",
        youtubeId: "sSaZyyfQWGA",
        title: "Noorani Qaida Lesson 1 with Tajweed",
        category: "noorani-qaida",
        duration: "Tajweed",
        description: "Haroof-e-Mufridat pronunciation practice with guided Tajweed rules.",
    },
];

interface CourseVideoGalleryProps {
    videos: CourseVideoItem[];
    initialVideoId?: string;
    heading?: string;
    subheading?: string;
    sectionId?: string;
}

export function CourseVideoGallery({
    videos,
    initialVideoId,
    heading = "Sample Video Lessons",
    subheading = "Watch real walkthrough lessons and methodology guides directly below.",
    sectionId,
}: CourseVideoGalleryProps) {
    const initial =
        videos.find((v) => v.id === initialVideoId || v.category === initialVideoId) ?? videos[0];
    const [activeVideo, setActiveVideo] = useState<CourseVideoItem>(initial);
    const [isPlaying, setIsPlaying] = useState(false);

    if (!activeVideo) return null;

    const embedSrc = `https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0${
        isPlaying ? "&autoplay=1" : ""
    }`;
    const watchUrl = `https://www.youtube.com/watch?v=${activeVideo.youtubeId}`;
    const thumbnailUrl = `https://i.ytimg.com/vi/${activeVideo.youtubeId}/hqdefault.jpg`;

    return (
        <section id={sectionId} className="py-20 bg-white border-t border-slate-200/70">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">
                        Video Library
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{heading}</h2>
                    <p className="mt-3 text-base text-slate-600 max-w-2xl mx-auto">{subheading}</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8 items-start">
                    {/* Main Player */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="bg-emerald-950 rounded-3xl overflow-hidden shadow-xl border border-emerald-200 aspect-video relative">
                            {!isPlaying ? (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Image
                                        src={thumbnailUrl}
                                        alt={activeVideo.title}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 66vw"
                                        className="object-cover opacity-80"
                                    />
                                    <div className="absolute inset-0 bg-emerald-950/45" />
                                    <button
                                        type="button"
                                        onClick={() => setIsPlaying(true)}
                                        aria-label={`Play ${activeVideo.title}`}
                                        className="relative z-10 w-20 h-20 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-110 cursor-pointer"
                                    >
                                        <PlayCircle size={42} />
                                    </button>
                                    <div className="absolute bottom-5 left-6 right-6 text-white pointer-events-none">
                                        <span className="inline-block rounded-full bg-emerald-600/90 px-3 py-0.5 text-xs font-semibold mb-2">
                                            {activeVideo.duration}
                                        </span>
                                        <h3 className="text-lg sm:text-xl font-bold">{activeVideo.title}</h3>
                                    </div>
                                </div>
                            ) : (
                                <iframe
                                    key={activeVideo.youtubeId}
                                    className="w-full h-full"
                                    src={embedSrc}
                                    title={activeVideo.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                />
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                            <div>
                                <h3 className="font-bold text-slate-900">{activeVideo.title}</h3>
                                <p className="text-sm text-slate-500">{activeVideo.description}</p>
                            </div>
                            <a
                                href={watchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 min-h-[44px] text-xs font-semibold text-white transition-colors shrink-0 w-full sm:w-auto"
                            >
                                Open on YouTube <ExternalLink size={14} />
                            </a>
                        </div>
                    </div>

                    {/* Playlist Selector */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
                            Available Lessons ({videos.length})
                        </h4>
                        {videos.map((video) => {
                            const isActive = video.id === activeVideo.id;
                            return (
                                <button
                                    key={video.id}
                                    type="button"
                                    onClick={() => {
                                        setActiveVideo(video);
                                        setIsPlaying(true);
                                    }}
                                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                                        isActive
                                            ? "bg-emerald-50 border-emerald-500 shadow-xs"
                                            : "bg-slate-50/70 border-slate-200 hover:border-emerald-300 hover:bg-white"
                                    }`}
                                >
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                            isActive
                                                ? "bg-emerald-600 text-white"
                                                : "bg-white border border-slate-200 text-emerald-600"
                                        }`}
                                    >
                                        <PlayCircle size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-xs font-semibold text-emerald-700 mb-0.5">
                                            {video.duration}
                                        </div>
                                        <div className="font-bold text-sm text-slate-900 leading-snug">
                                            {video.title}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                            {video.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
