import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Languages } from "lucide-react";

export default function QuranTranslationCoursePage() {
    const modules = [
        "Word-for-Word Quranic Vocabulary & Root Analysis",
        "High-Frequency Quranic Verbs, Nouns, and Particles",
        "Idiomatic English & Urdu Translation Accuracy",
        "Daily Salah Surah Meaning & Spiritual Reflection",
    ];

    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans">
            <Navbar />
            <PageHeader
                title="Quran Translation Course"
                description="Bridge the gap between recitation and comprehension through structured word-by-word Quran translation."
                backgroundImage="https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=2000"
            />
            <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-emerald-100 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <Languages size={14} /> Word-by-Word Comprehension
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Course Highlights
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {modules.map((m) => (
                            <div key={m} className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/50 dark:bg-slate-800">
                                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{m}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                            href="/book-trial?course=Quran+Translation"
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 font-bold text-sm"
                        >
                            Book Free Trial <ArrowRight size={16} />
                        </Link>
                        <Link
                            href="/plans"
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-slate-700 px-6 py-3 font-bold text-sm text-emerald-700 dark:text-emerald-300"
                        >
                            View Subscription Plans
                        </Link>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}
