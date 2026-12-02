"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { COURSE_VIDEOS, CourseVideoGallery } from "@/components/CourseVideoGallery";
import Image from "next/image";
import Link from "next/link";
import {
    Award,
    BookOpen,
    Calculator,
    Calendar,
    Clock,
    Heart,
    Play,
    Shield,
    Trophy,
} from "lucide-react";

export default function HifzPage() {
    const tracks = [
        {
            title: "Track 1: Juz Amma (User-Friendly Start)",
            description: "Perfect for beginners and kids. Memorize the 30th Juz containing short Surahs.",
            duration: "6-8 Months",
        },
        {
            title: "Track 2: Selected Surahs",
            description: "Memorize important Surahs like Yaseen, Al-Mulk, Al-Waqiah, and Al-Kahf.",
            duration: "4-6 Months",
        },
        {
            title: "Track 3: Full Quran Hifz",
            description: "The complete journey from Al-Fatiha to An-Nas. Requires dedication and consistency.",
            duration: "2-3 Years",
        },
        {
            title: "Track 4: Hifz Revision (Ijazah)",
            description: "For those who have completed Hifz and want to strengthen their retention or get certified.",
            duration: "Custom",
        },
    ];

    const methodology = [
        {
            title: "New Lesson (Sabaq)",
            desc: "Daily assignment of new verses. The amount depends on the student's capacity and time.",
        },
        {
            title: "Recent Revision (Sabaqi)",
            desc: "Reviewing the verses memorized in the last 7 days to ensure they move to long-term memory.",
        },
        {
            title: "Old Revision (Manzil)",
            desc: "Systematic review of older portions (Juz) to prevent forgetting previous lessons.",
        },
    ];

    return (
        <main className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
            <Navbar />

            {/* Hero Section (Unified Emerald Green) */}
            <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-28 overflow-hidden bg-emerald-900">
                <div className="absolute inset-0 opacity-15 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />
                <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-24 bg-gradient-to-t from-slate-50 to-transparent z-10" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                    <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
                        <div className="space-y-6 sm:space-y-8 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 bg-emerald-800/60 text-emerald-100 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border border-emerald-700 backdrop-blur-sm">
                                <Trophy size={16} className="text-emerald-300" />
                                <span>Premier Memorization Program</span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
                                Carry the Light <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-300">
                                    In Your Heart
                                </span>
                            </h1>

                            <p className="text-base sm:text-lg text-emerald-100 leading-relaxed max-w-xl mx-auto lg:mx-0">
                                Embark on the noble journey of becoming a Hafiz. Our structured &ldquo;Retention-First&rdquo; methodology ensures you memorize steadily and retain long-term.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                                <Link
                                    href="/book-trial"
                                    className="inline-flex justify-center items-center px-8 py-3.5 min-h-[48px] text-sm sm:text-base font-bold rounded-full text-emerald-900 bg-white hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:shadow-xl w-full sm:w-auto"
                                >
                                    Start Hifz Journey
                                </Link>
                                <Link
                                    href="#hifz-videos"
                                    className="inline-flex justify-center items-center px-8 py-3.5 min-h-[48px] text-sm sm:text-base font-bold rounded-full text-white border border-emerald-400 hover:bg-emerald-800/60 transition-all duration-300 gap-2 w-full sm:w-auto"
                                >
                                    <Play size={18} /> Methodology Video
                                </Link>
                            </div>

                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-emerald-100/90 text-xs sm:text-sm font-medium pt-1">
                                <div className="flex items-center gap-2">
                                    <Clock size={17} className="text-emerald-300" /> 60 Min Classes
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar size={17} className="text-emerald-300" /> 5-6 Days/Week
                                </div>
                                <div className="flex items-center gap-2">
                                    <Shield size={17} className="text-emerald-300" /> Expert Huffaz
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative z-10 bg-white rounded-3xl p-2 shadow-2xl">
                                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden">
                                    <Image
                                        src="/images/course-hifz.jpg"
                                        alt="Open Holy Quran on wooden rehal beside study tablet"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 bg-white text-emerald-950 p-4 sm:p-5 rounded-2xl shadow-xl border border-emerald-100 sm:max-w-xs">
                                    <p className="font-serif italic text-sm sm:text-base leading-snug">
                                        &ldquo;The one who recites the Quran and memorizes it will be with the noble righteous scribes.&rdquo;
                                    </p>
                                    <p className="text-xs text-emerald-600 font-bold mt-2 uppercase tracking-wide">
                                        - Sahih Al-Bukhari
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Memorize? */}
            <section className="py-20 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <span className="text-emerald-600 font-bold tracking-wide uppercase text-sm">Benefits</span>
                        <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Rewards of a Hafiz</h2>
                        <p className="mt-4 max-w-2xl text-lg text-slate-500 mx-auto">
                            It is not just about memory; it is about spiritual elevation and mental discipline.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Highest Rank in Jannah",
                                desc: "You will be told to recite and ascend. Your rank will be at the last verse you recite.",
                                icon: <Trophy className="text-emerald-600" size={30} />,
                            },
                            {
                                title: "Intercession",
                                desc: "The Quran will intercede for its companion on the Day of Judgment.",
                                icon: <Heart className="text-emerald-600" size={30} />,
                            },
                            {
                                title: "Mental Sharpness",
                                desc: "Memorization enhances cognitive abilities, focus, and discipline in daily life.",
                                icon: <Calculator className="text-emerald-600" size={30} />,
                            },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className="bg-white p-8 rounded-2xl shadow-xs border border-slate-200/80 hover:border-emerald-300 hover:shadow-lg transition-all duration-300 group text-center"
                            >
                                <div className="w-16 h-16 mx-auto bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                <p className="text-slate-600 leading-relaxed text-sm">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Methodology */}
            <section className="py-24 bg-emerald-950 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <span className="text-emerald-400 font-bold tracking-wide uppercase text-sm mb-2 block">
                                Our approach
                            </span>
                            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">The 3-Step Hifz System</h2>
                            <p className="text-emerald-100/80 text-lg mb-8 leading-relaxed">
                                The biggest challenge in Hifz is forgetting what you memorized. Our system prioritizes revision over new lessons to build lasting retention.
                            </p>

                            <div className="space-y-6">
                                {methodology.map((step, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-xl font-bold shrink-0 shadow-lg shadow-emerald-950/50">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold mb-1.5">{step.title}</h4>
                                            <p className="text-emerald-100/75 leading-relaxed text-sm">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white/10 p-8 rounded-3xl border border-emerald-400/20 backdrop-blur-sm">
                            <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                                <BookOpen className="text-emerald-400" /> Available Tracks
                            </h3>
                            <div className="space-y-4">
                                {tracks.map((track, i) => (
                                    <div
                                        key={i}
                                        className="bg-emerald-900/50 p-4 rounded-xl hover:bg-emerald-900/80 transition-colors border border-emerald-500/20"
                                    >
                                        <div className="flex justify-between items-start gap-2 mb-1">
                                            <h4 className="font-bold text-base text-white">{track.title}</h4>
                                            <span className="text-xs font-bold bg-emerald-500/20 text-emerald-200 px-2.5 py-1 rounded-full shrink-0">
                                                {track.duration}
                                            </span>
                                        </div>
                                        <p className="text-sm text-emerald-100/75">{track.description}</p>
                                    </div>
                                ))}
                            </div>
                            <Link
                                href="/book-trial"
                                className="block w-full text-center bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl mt-8 transition-colors shadow-lg"
                            >
                                Choose Your Track
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Hifz Methodology Videos */}
            <CourseVideoGallery
                sectionId="hifz-videos"
                videos={COURSE_VIDEOS.filter((v) => v.category === "hifz")}
                heading="Watch Hifz Methodology Videos"
                subheading="Learn how our daily Sabaq, Sabaqi, and Manzil structure helps students memorize and retain accurately."
            />

            {/* CTA */}
            <section className="bg-emerald-900 py-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <div className="inline-block p-3 rounded-full bg-emerald-800/70 mb-6">
                        <Award className="text-emerald-300 w-8 h-8" />
                    </div>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">Ready to Commit?</h2>
                    <p className="text-emerald-100 text-xl mb-10 max-w-2xl mx-auto">
                        Hifz is a rewarding long-term commitment. Book a free assessment to build a schedule for you or your child.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/book-trial"
                            className="bg-white text-emerald-900 font-bold py-4 px-10 rounded-full hover:bg-emerald-50 transition-all shadow-xl hover:-translate-y-0.5"
                        >
                            Book Free Assessment
                        </Link>
                        <Link
                            href="/support"
                            className="bg-transparent border-2 border-emerald-400 text-emerald-100 font-bold py-4 px-10 rounded-full hover:bg-emerald-800/60 transition-all"
                        >
                            Talk to Counselor
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
