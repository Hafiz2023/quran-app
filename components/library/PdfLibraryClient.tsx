"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    BookOpen,
    Clock,
    Download,
    Eye,
    Heart,
    Lock,
    Search,
    Sparkles,
    X,
} from "lucide-react";
import { BOOK_CATEGORIES } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import { downloadFile } from "@/lib/utils/downloadFile";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";

export interface LibraryBookView {
    id: string;
    serialNumber: string;
    title: string;
    author: string;
    category: string;
    language: string;
    description: string;
    coverImage: string;
    fileName: string;
    fileSizeBytes: number;
    accessType: "Free" | "Paid";
    allowDownload: boolean;
    assignedCourses: string[];
    assignedPlans: string[];
    status: "Active" | "Inactive";
    viewsCount: number;
    downloadsCount: number;
    uploadedAt: string;
    canAccess: boolean;
    accessReason?: string;
}

export function PdfLibraryClient({
    compact = false,
    initialCategory = "All",
}: {
    compact?: boolean;
    initialCategory?: string;
}) {
    const [books, setBooks] = useState<LibraryBookView[]>([]);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [recentIds, setRecentIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState<string>(initialCategory);
    const [search, setSearch] = useState("");
    const [viewMode, setViewMode] = useState<"all" | "favorites" | "recent">("all");
    const [previewBook, setPreviewBook] = useState<LibraryBookView | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const loadBooks = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchWithTimeout("/api/books");
            if (res.ok) {
                const json = await res.json();
                setBooks(Array.isArray(json.books) ? json.books : []);
                setFavorites(Array.isArray(json.favorites) ? json.favorites : []);
                setRecentIds(Array.isArray(json.recentBookIds) ? json.recentBookIds : []);
            }
        } catch {
            setErrorMessage("Unable to load PDF Book Store.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadBooks();
    }, [loadBooks]);

    const visibleBooks = useMemo(() => {
        let list = books;
        if (viewMode === "favorites") {
            const favSet = new Set(favorites);
            list = list.filter((b) => favSet.has(b.id));
        } else if (viewMode === "recent") {
            const orderMap = new Map(recentIds.map((id, idx) => [id, idx]));
            list = list
                .filter((b) => orderMap.has(b.id))
                .sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99));
        }

        if (category !== "All") {
            list = list.filter((b) => b.category === category);
        }

        if (search.trim()) {
            const q = search.toLowerCase().trim();
            list = list.filter(
                (b) =>
                    b.title.toLowerCase().includes(q) ||
                    b.author.toLowerCase().includes(q) ||
                    b.category.toLowerCase().includes(q) ||
                    b.language.toLowerCase().includes(q)
            );
        }
        return list;
    }, [books, favorites, recentIds, viewMode, category, search]);

    const handleToggleFavorite = async (bookId: string) => {
        setErrorMessage(null);
        try {
            const res = await fetchWithTimeout(`/api/books/${bookId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "toggle_favorite" }),
            });
            if (res.status === 401) {
                setErrorMessage("Please sign in to save favorite books.");
                return;
            }
            if (res.ok) {
                const data = await res.json();
                setFavorites(data.activity?.favorites ?? []);
            }
        } catch {
            setErrorMessage("Could not update favorite status.");
        }
    };

    const handleOpenPreview = (book: LibraryBookView) => {
        if (!book.canAccess) {
            setErrorMessage(book.accessReason ?? "Active subscription required to read this book.");
            return;
        }
        setErrorMessage(null);
        setPreviewBook(book);
        setRecentIds((prev) => [book.id, ...prev.filter((id) => id !== book.id)].slice(0, 12));
    };

    const handleDownload = async (book: LibraryBookView) => {
        setErrorMessage(null);
        try {
            await downloadFile(`/api/books/${book.id}/file?mode=download`, book.fileName);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Unable to download this book.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Search & Filter Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Islamic PDF books by title, author, or language..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            aria-label="Filter books by category"
                            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 outline-none focus:border-emerald-500"
                        >
                            <option value="All">All Categories ({books.length})</option>
                            {BOOK_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>

                        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                            {(
                                [
                                    { id: "all", label: "All Books" },
                                    { id: "favorites", label: `Favorites (${favorites.length})` },
                                    { id: "recent", label: `Recent (${recentIds.length})` },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setViewMode(tab.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                        viewMode === tab.id
                                            ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs"
                                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {!compact && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        <button
                            type="button"
                            onClick={() => setCategory("All")}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                                category === "All"
                                    ? "bg-emerald-600 text-white border-emerald-600"
                                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                            }`}
                        >
                            All
                        </button>
                        {BOOK_CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCategory(cat)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                                    category === cat
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {errorMessage && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={() => setErrorMessage(null)}
                        className="text-xs font-bold underline cursor-pointer"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-80 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse"
                        />
                    ))}
                </div>
            ) : visibleBooks.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
                    <BookOpen size={36} className="mx-auto text-emerald-600/60" />
                    <h3 className="font-bold text-slate-900 dark:text-white">No books matched your filter</h3>
                    <p className="text-sm text-slate-500">
                        Try selecting another Islamic book category or clearing your search query.
                    </p>
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleBooks.map((book) => {
                        const isFav = favorites.includes(book.id);
                        return (
                            <div
                                key={book.id}
                                className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs qutor-card-hover group flex flex-col"
                            >
                                <div className="relative h-44 bg-emerald-950 overflow-hidden">
                                    <Image
                                        src={book.coverImage || "/images/hero-quran-desk.jpg"}
                                        alt={book.title}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        unoptimized={Boolean(book.coverImage?.startsWith("/api/"))}
                                        className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/20 to-transparent" />

                                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                        <span
                                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                                book.accessType === "Free"
                                                    ? "bg-emerald-500 text-white"
                                                    : "bg-amber-500 text-slate-950"
                                            }`}
                                        >
                                            {book.accessType === "Free" ? "Free Access" : "Premium Plan"}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-slate-800">
                                            {book.language}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => void handleToggleFavorite(book.id)}
                                        aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                                        className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors cursor-pointer ${
                                            isFav
                                                ? "bg-rose-500 text-white"
                                                : "bg-white/85 text-slate-700 hover:bg-white"
                                        }`}
                                    >
                                        <Heart size={15} fill={isFav ? "currentColor" : "none"} />
                                    </button>

                                    <div className="absolute bottom-3 left-3 right-3 text-white">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                                            {book.category}
                                        </span>
                                        <h3 className="font-bold text-base leading-snug line-clamp-1">
                                            {book.title}
                                        </h3>
                                    </div>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                By {book.author}
                                            </span>
                                            <span>{formatAbbreviatedDate(book.uploadedAt)}</span>
                                        </div>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                            {book.description}
                                        </p>
                                        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                                            <span className="inline-flex items-center gap-1">
                                                <Eye size={12} /> {book.viewsCount} views
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Download size={12} /> {book.downloadsCount} downloads
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Clock size={12} /> {(book.fileSizeBytes / 1024).toFixed(0)} KB
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                        {book.canAccess ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenPreview(book)}
                                                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
                                                >
                                                    <BookOpen size={14} /> Read Online
                                                </button>
                                                {book.allowDownload ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleDownload(book)}
                                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 px-3 py-2 text-xs font-bold transition-colors"
                                                    >
                                                        <Download size={14} /> PDF
                                                    </button>
                                                ) : (
                                                    <span
                                                        title="Download restricted — online reading enabled"
                                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-[11px] font-semibold text-slate-400"
                                                    >
                                                        <Lock size={12} /> Read-Only
                                                    </span>
                                                )}
                                            </>
                                        ) : (
                                            <a
                                                href="/plans"
                                                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-2 text-xs font-bold transition-colors"
                                            >
                                                <Sparkles size={14} /> Unlock with Plan
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Online PDF Reader Modal */}
            {previewBook && (
                <div
                    onClick={() => setPreviewBook(null)}
                    className="fixed inset-0 z-50 bg-emerald-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 qutor-animate-fade"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="qutor-animate-modal bg-card text-card-foreground rounded-2xl border border-border w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-2xl"
                    >
                        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                                    {previewBook.category}
                                </span>
                                <h3 className="font-bold text-slate-900 dark:text-white truncate">
                                    {previewBook.title} — <span className="text-slate-500 font-normal">{previewBook.author}</span>
                                </h3>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {previewBook.allowDownload && (
                                    <button
                                        type="button"
                                        onClick={() => void handleDownload(previewBook)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold"
                                    >
                                        <Download size={14} /> Download PDF
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPreviewBook(null)}
                                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                    aria-label="Close reader"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative">
                            <iframe
                                src={`/api/books/${previewBook.id}/file?mode=preview`}
                                title={previewBook.title}
                                className="w-full h-full border-0"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
