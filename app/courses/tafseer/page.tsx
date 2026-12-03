import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";
import { CheckCircle2, ArrowRight, BookOpen } from "lucide-react";

export default function TafseerCoursePage() {
    const modules = [
        "Principles of Usul al-Tafseer & Context of Revelation (Asbab al-Nuzul)",
        "Deep Thematic Exegesis of Surah Al-Fatihah & Juz Amma",
        "Selected Makki & Madani Surahs (Al-Kahf, Yaseen, Ar-Rahman, Al-Mulk)",
        "Connecting Classical Commentary (Ibn Kathir & As-Sa'di) to Daily Life",
    ];

    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans">
            <Navbar />
            <PageHeader
                title="Tafseer-ul-Quran Course"
                description="Understand the wisdom, historical context, and timeless guidance of the Noble Quran with qualified scholars."
                backgroundImage="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=2000"
            />
            <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-emerald-100 dark:border-slate-800 shadow-sm space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <BookOpen size={14} /> 1-on-1 Scholarly Study
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                        What You Will Learn in Tafseer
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
                            href="/book-trial?course=Tafseer"
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3 font-bold text-sm"
                        >
                            Book Free Trial <ArrowRight size={16} />
                        </Link>
                        <Link
                            href="/library"
                            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-slate-700 px-6 py-3 font-bold text-sm text-emerald-700 dark:text-emerald-300"
                        >
                            Browse Tafseer PDFs
                        </Link>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}
