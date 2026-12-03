"use client";

import {
    BookMarked,
    Clock,
    CreditCard,
    Monitor,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Users,
} from "lucide-react";

const FEATURES = [
    {
        icon: Monitor,
        title: "Interactive Classroom",
        badge: "1-on-1 Live",
        description:
            "Built-in video, audio, and digital Quran tools designed specifically for clear Tajweed and recitation feedback.",
    },
    {
        icon: Users,
        title: "Hand-Picked Ijazah Tutors",
        badge: "Verified",
        description:
            "Rigorous verification ensures only qualified Huffaz and Ijazah-certified teachers guide you and your family.",
    },
    {
        icon: Clock,
        title: "Flexible 24/7 Schedule",
        badge: "Global UTC",
        description:
            "Learn at your own pace with double-booking protection and policy-friendly rescheduling across all time zones.",
    },
    {
        icon: ShieldCheck,
        title: "Parental Watch & Progress",
        badge: "Weekly Reports",
        description:
            "Track weekly attendance, lesson notes, and Surah milestones from your dedicated Student Portal.",
    },
    {
        icon: RefreshCw,
        title: "Smart Tutor Replacement",
        badge: "Credits Safe",
        description:
            "If a tutor becomes unavailable, we match a qualified replacement at your exact level while preserving credits.",
    },
    {
        icon: BookMarked,
        title: "Islamic PDF Book Store",
        badge: "Digital Library",
        description:
            "Preview, favorite, and download authorized Noorani Qaida, Tajweed, Hifz, Tafseer, and Hadith PDFs.",
    },
    {
        icon: CreditCard,
        title: "Flexible Plans & Gateways",
        badge: "Instant Receipts",
        description:
            "Weekly, Monthly, and Yearly plans supporting JazzCash, EasyPaisa, Bank Transfer, and Online Card.",
    },
    {
        icon: Sparkles,
        title: "Structured 7-Course Track",
        badge: "All Ages",
        description:
            "Progress smoothly across Noorani Qaida, Quran Reading, Tajweed, Hifz-ul-Quran, Tafseer, Translation, and Islamic Studies.",
    },
];

export default function Features() {
    const repeatedFeatures = [...FEATURES, ...FEATURES];

    return (
        <section
            className="py-16 sm:py-24 bg-white dark:bg-slate-950 overflow-hidden"
            id="features"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12 sm:mb-14">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-3">
                        <Sparkles size={13} className="text-amber-500" /> Academy Highlights
                    </span>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl mb-4">
                        Why Choose Qutor?
                    </h2>
                    <p className="text-base sm:text-xl text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
                        We&apos;ve built the most advanced platform to make learning the Holy Quran easy, reliable, and effective.
                    </p>
                </div>
            </div>

            {/* Smooth Continuous Right-to-Left Responsive Slider */}
            <div
                className="relative w-full overflow-hidden qutor-marquee-container py-2"
                aria-label="Why Choose Qutor highlights slider"
            >
                {/* Soft responsive edge fades */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-10 bg-gradient-to-r from-white dark:from-slate-950 to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-10 bg-gradient-to-l from-white dark:from-slate-950 to-transparent" />

                <div className="qutor-marquee-track gap-4 sm:gap-6 px-4">
                    {repeatedFeatures.map((feature, index) => {
                        const Icon = feature.icon;
                        const isClone = index >= FEATURES.length;
                        return (
                            <article
                                key={`${feature.title}-${index}`}
                                aria-hidden={isClone}
                                className="w-[270px] sm:w-[310px] lg:w-[340px] shrink-0 p-6 sm:p-7 bg-[#fdfbf7] dark:bg-slate-900 rounded-2xl border border-emerald-100/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-lg transition-all duration-300 group flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-5">
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white dark:bg-slate-800 rounded-xl shadow-xs border border-emerald-100 dark:border-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                            <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <span className="rounded-full bg-amber-100/80 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2.5 py-1 text-[11px] font-bold">
                                            {feature.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                                        {feature.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
