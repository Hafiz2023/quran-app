import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { PdfLibraryClient } from "@/components/library/PdfLibraryClient";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";

export default function LibraryPage() {
    return (
        <main className="min-h-screen bg-[#fdfbf7] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
            <Navbar />
            <PageHeader
                title="Islamic PDF Book Store & Digital Library"
                description="Read online, preview, favorite, and download authorized Holy Quran, Noorani Qaida, Tajweed, Hifz, Tafseer, Hadith, and Islamic Studies PDF books."
                backgroundImage="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=2000"
            />
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/library/quran-pak"
                        className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100 dark:hover:bg-emerald-950/70"
                    >
                        <span className="flex items-center gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                <BookOpen size={24} />
                            </span>
                            <span>
                                <span className="block font-bold">Quran Pak — Para (Juz) 1–30</span>
                                <span className="mt-1 block text-sm text-emerald-800 dark:text-emerald-200">
                                    Choose a para to read online or download its PDF.
                                </span>
                            </span>
                        </span>
                        <ChevronRight className="shrink-0" size={20} />
                    </Link>
                    <PdfLibraryClient />
                </div>
            </section>
            <Footer />
        </main>
    );
}
