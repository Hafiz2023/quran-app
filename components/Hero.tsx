"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Star, CheckCircle, Video, Mic, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function Hero() {
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-[#fdfbf7] via-emerald-50/40 to-white dark:from-[#07110d] dark:via-emerald-950/20 dark:to-[#07110d] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 opacity-10 pointer-events-none">
                <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#059669" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-4.9C93.5,9.3,82.2,22.9,71.1,34.2C60,45.5,49,54.5,37.1,62.6C25.2,70.7,12.4,77.9,-1.4,80.3C-15.2,82.7,-30,80.3,-42.9,73.1C-55.8,65.9,-66.8,53.9,-75.6,40.3C-84.4,26.7,-91,11.5,-89.6,-3.2C-88.2,-17.9,-78.8,-32,-67.7,-43.3C-56.6,-54.6,-43.8,-63.1,-30.9,-71.1C-18,-79.1,-5,-86.6,6.3,-97.5L17.6,-108.4" transform="translate(100 100)" />
                </svg>
            </div>
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-200/20 dark:bg-emerald-700/15 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-6 text-center lg:text-left"
                    >
                        <div className="inline-flex items-center gap-2 bg-emerald-100/90 dark:bg-emerald-950/80 border border-emerald-200/70 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold mb-5 sm:mb-6 shadow-xs">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Over 50,000 Active Students Worldwide
                        </div>

                        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-[1.12] tracking-tight mb-5 sm:mb-6">
                            Master the Quran <br />
                            <span className="text-emerald-600 dark:text-emerald-400">from Anywhere</span>
                        </h1>

                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mb-7 sm:mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0">
                            Connect with hand-picked, Ijazah-certified tutors for Tajweed, Hifz, and Arabic. Experience the world&apos;s most advanced 1-on-1 Quran classroom designed for kids and adults.
                        </p>

                        <div className="flex flex-row flex-wrap gap-2.5 sm:gap-4 mb-8 sm:mb-10 justify-center lg:justify-start">
                            <Link
                                href="/book-trial"
                                className="inline-flex justify-center items-center px-5 py-2.5 sm:px-8 sm:py-4 min-h-[44px] text-xs sm:text-base font-bold rounded-full text-white bg-emerald-600 hover:bg-emerald-700 transition-all duration-200 shadow-md sm:shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/45 hover:-translate-y-0.5 active:scale-[0.98]"
                            >
                                Book Free Trial
                            </Link>
                            <Link
                                href="/tutors"
                                className="inline-flex justify-center items-center px-5 py-2.5 sm:px-8 sm:py-4 min-h-[44px] text-xs sm:text-base font-bold rounded-full text-slate-700 dark:text-slate-200 bg-card border border-border hover:border-emerald-400 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98] gap-1.5 sm:gap-2"
                            >
                                <Play size={14} className="text-emerald-600 dark:text-emerald-400 fill-current sm:w-[18px] sm:h-[18px]" />
                                Find a Tutor
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                            <div className="flex items-center gap-2">
                                <CheckCircle size={17} className="text-emerald-500 shrink-0" />
                                <span>Verified Ijazah Tutors</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={17} className="text-emerald-500 shrink-0" />
                                <span>24/7 Flexible Timing</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={17} className="text-emerald-500 shrink-0" />
                                <span>Free Trial Session</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Image/Visual Showcase */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.12 }}
                        className="lg:col-span-6 relative"
                    >
                        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
                            {/* Main Classroom Showcase Card */}
                            <div className="bg-card rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-border z-10 relative">
                                {/* Window Chrome */}
                                <div className="bg-slate-50/90 dark:bg-slate-900/80 px-4 py-3 border-b border-border flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-rose-400"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                                        <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
                                            Surah Al-Mulk • Tajweed Practice
                                        </span>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] px-2.5 py-0.5 rounded-full font-bold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                        LIVE HD
                                    </div>
                                </div>

                                {/* Featured Banner Image */}
                                <div className="relative h-44 sm:h-52 lg:h-56 w-full overflow-hidden">
                                    <Image
                                        src="/images/hero-quran-desk.jpg"
                                        alt="Open Holy Quran on a carved wooden rehal beside an online classroom laptop"
                                        fill
                                        priority
                                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 640px"
                                        className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
                                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                                        <div>
                                            <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
                                                Interactive Mushaf Whiteboard
                                            </p>
                                            <p className="text-sm sm:text-base font-bold">
                                                1-on-1 Live Recitation &amp; Makharij Correction
                                            </p>
                                        </div>
                                        <div className="hidden sm:flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium border border-white/20">
                                            <BookOpen size={14} className="text-emerald-300" />
                                            <span>Juz 29</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Dual Video Feed Row */}
                                <div className="p-3.5 sm:p-5 bg-gradient-to-br from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-slate-900">
                                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                        {/* Tutor Video Tile */}
                                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-md border border-emerald-100 dark:border-emerald-900 group">
                                            <Image
                                                src="/images/tutor-ahmed.jpg"
                                                alt="Sheikh Ahmed teaching Quran online"
                                                fill
                                                sizes="(max-width: 768px) 45vw, 280px"
                                                className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                                            <div className="absolute top-2 right-2 bg-emerald-600/90 backdrop-blur-xs text-white p-1.5 rounded-lg">
                                                <Mic size={12} />
                                            </div>
                                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                                                <div>
                                                    <div className="text-xs sm:text-sm font-semibold leading-tight">Sheikh Ahmed</div>
                                                    <div className="text-[10px] text-emerald-200">Ijazah Tutor</div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Student Video Tile */}
                                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-md border border-border group">
                                            <Image
                                                src="/images/hero-student-session.jpg"
                                                alt="Student learning Quran online with parent support"
                                                fill
                                                sizes="(max-width: 768px) 45vw, 280px"
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                                            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs text-emerald-700 p-1.5 rounded-lg">
                                                <Video size={12} />
                                            </div>
                                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                                                <div>
                                                    <div className="text-xs sm:text-sm font-semibold leading-tight">Student &amp; Parent</div>
                                                    <div className="text-[10px] text-slate-200">Parental Watch On</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Session Bar */}
                                    <div className="mt-3.5 sm:mt-4 bg-card px-3.5 py-2.5 rounded-xl shadow-xs border border-border flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-sm shrink-0">
                                                A
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                                    Next Lesson: Noon &amp; Meem Mushaddadah
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">45 min session • Audio &amp; Whiteboard synced</div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-lg">
                                            4.9 ★
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Rating Badge (responsive safe positioning) */}
                            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 z-20 bg-card px-4 py-3 rounded-2xl shadow-xl border border-border inline-flex items-center gap-3">
                                <div className="bg-amber-100 dark:bg-amber-950 p-2 rounded-xl text-amber-600 dark:text-amber-400">
                                    <Star fill="currentColor" size={20} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white">4.9/5 Parent Rating</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">12,000+ verified reviews</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
