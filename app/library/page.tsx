import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { PdfLibraryClient } from "@/components/library/PdfLibraryClient";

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
                    <PdfLibraryClient />
                </div>
            </section>
            <Footer />
        </main>
    );
}
