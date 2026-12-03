"use client";

import { useCallback, useEffect, useState } from "react";
import { BookMarked, CheckCircle2, Download, Eye, Plus, Trash2, Upload } from "lucide-react";
import { ACADEMY_COURSES, BOOK_CATEGORIES } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { BookRecord } from "@/lib/services/bookService";
import { formatAbbreviatedDate } from "@/lib/utils/formatDate";
import { StatusChip } from "@/components/admin/StatusChip";

export default function AdminLibraryPage() {
    const [books, setBooks] = useState<BookRecord[]>([]);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const [form, setForm] = useState({
        title: "",
        author: "",
        category: BOOK_CATEGORIES[0] as string,
        language: "Arabic & English",
        description: "",
        accessType: "Free" as "Free" | "Paid",
        allowDownload: true,
        status: "Active" as "Active" | "Inactive",
        assignedCourses: "Noorani Qaida, Tajweed",
        assignedPlans: "Monthly Standard, Yearly Scholar",
    });
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);

    const loadBooks = useCallback(async () => {
        const res = await fetchWithTimeout("/api/books?all=1");
        if (res.ok) {
            const json = await res.json();
            setBooks(Array.isArray(json.books) ? json.books : []);
        }
    }, []);

    useEffect(() => {
        void loadBooks();
    }, [loadBooks]);

    const handleUploadBook = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pdfFile) {
            setError("Please select a PDF file to upload.");
            return;
        }
        setUploading(true);
        setError(null);
        setFeedback(null);

        try {
            const fd = new FormData();
            fd.append("title", form.title);
            fd.append("author", form.author);
            fd.append("category", form.category);
            fd.append("language", form.language);
            fd.append("description", form.description);
            fd.append("accessType", form.accessType);
            fd.append("allowDownload", String(form.allowDownload));
            fd.append("status", form.status);
            fd.append("assignedCourses", form.assignedCourses);
            fd.append("assignedPlans", form.assignedPlans);
            fd.append("pdfFile", pdfFile);
            if (coverFile) fd.append("coverFile", coverFile);

            const res = await fetch("/api/books", {
                method: "POST",
                body: fd,
            });
            const json = await res.json().catch(() => null);
            if (!res.ok) {
                setError(json?.error ?? "Failed to upload PDF book.");
                return;
            }
            setFeedback(`Uploaded "${json.book.title}" (${json.book.serialNumber}) to protected storage.`);
            setForm({ ...form, title: "", author: "", description: "" });
            setPdfFile(null);
            setCoverFile(null);
            await loadBooks();
        } finally {
            setUploading(false);
        }
    };

    const toggleBookField = async (
        book: BookRecord,
        updates: Partial<Pick<BookRecord, "status" | "accessType" | "allowDownload">>
    ) => {
        await fetchWithTimeout(`/api/books/${book.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updates),
        });
        await loadBooks();
    };

    const handleDelete = async (book: BookRecord) => {
        const res = await fetchWithTimeout(`/api/books/${book.id}`, { method: "DELETE" });
        if (res.ok) {
            setFeedback(`Removed "${book.title}".`);
            await loadBooks();
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <BookMarked className="text-emerald-600" /> Advanced PDF Book Store &amp; Islamic Library
                </h1>
                <p className="text-sm text-slate-500">
                    Upload protected PDF books, configure Free/Paid access, restrict downloads, assign courses/plans, and monitor views &amp; downloads.
                </p>
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {feedback}
                </div>
            )}

            {/* Upload Form */}
            <form
                onSubmit={handleUploadBook}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs"
            >
                <h2 className="font-bold text-lg flex items-center gap-2">
                    <Plus size={18} className="text-emerald-600" /> Upload New Islamic PDF Book
                </h2>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Book Title</label>
                        <input
                            required
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g. Tajweed Made Easy"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Author Name</label>
                        <input
                            required
                            type="text"
                            value={form.author}
                            onChange={(e) => setForm({ ...form, author: e.target.value })}
                            placeholder="e.g. Sheikh Muhammad"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Category</label>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        >
                            {BOOK_CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Language</label>
                        <input
                            type="text"
                            value={form.language}
                            onChange={(e) => setForm({ ...form, language: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Access Permission</label>
                        <select
                            value={form.accessType}
                            onChange={(e) => setForm({ ...form, accessType: e.target.value as "Free" | "Paid" })}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        >
                            <option value="Free">Free (All Students)</option>
                            <option value="Paid">Paid (Active Plan / Course)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Assigned Courses</label>
                        <input
                            type="text"
                            value={form.assignedCourses}
                            onChange={(e) => setForm({ ...form, assignedCourses: e.target.value })}
                            placeholder={ACADEMY_COURSES.slice(0, 3).join(", ")}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Short Description</label>
                    <textarea
                        rows={2}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">PDF File (Max 25 MB, .pdf)</label>
                        <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                            className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-bold"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Cover Image (Optional JPG/PNG)</label>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                            className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-slate-100 file:text-slate-700 file:font-bold"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.allowDownload}
                            onChange={(e) => setForm({ ...form, allowDownload: e.target.checked })}
                            className="h-4 w-4 text-emerald-600 rounded"
                        />
                        Allow PDF Downloads (uncheck for Read-Only online viewing)
                    </label>
                    <button
                        type="submit"
                        disabled={uploading}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-60"
                    >
                        <Upload size={16} /> {uploading ? "Uploading..." : "Upload Book to Store"}
                    </button>
                </div>
            </form>

            {/* Book Inventory Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-100/80 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-300">
                            <tr>
                                <th className="py-3.5 pl-6 pr-4">Book</th>
                                <th className="py-3.5 px-4">Category &amp; Language</th>
                                <th className="py-3.5 px-4">Access &amp; Download</th>
                                <th className="py-3.5 px-4">Analytics</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 pl-4 pr-6 text-right">Controls</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {books.map((b) => (
                                <tr key={b.id}>
                                    <td className="py-4 pl-6 pr-4">
                                        <div className="font-bold">{b.title}</div>
                                        <div className="text-xs text-slate-500">
                                            {b.author} · {b.serialNumber} · {formatAbbreviatedDate(b.uploadedAt)}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-xs">
                                        <div className="font-semibold">{b.category}</div>
                                        <div className="text-slate-500">{b.language}</div>
                                    </td>
                                    <td className="py-4 px-4 text-xs space-y-1">
                                        <div>
                                            <StatusChip status={b.accessType} />
                                        </div>
                                        <div className="text-slate-500">
                                            {b.allowDownload ? "Downloads Allowed" : "Read-Only Online"}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-xs tabular-nums">
                                        <div className="inline-flex items-center gap-1 mr-3">
                                            <Eye size={13} /> {b.viewsCount}
                                        </div>
                                        <div className="inline-flex items-center gap-1">
                                            <Download size={13} /> {b.downloadsCount}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <StatusChip status={b.status} />
                                    </td>
                                    <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                                        <div className="inline-flex flex-wrap gap-1.5 justify-end">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void toggleBookField(b, {
                                                        accessType: b.accessType === "Free" ? "Paid" : "Free",
                                                    })
                                                }
                                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                                            >
                                                Set {b.accessType === "Free" ? "Paid" : "Free"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void toggleBookField(b, { allowDownload: !b.allowDownload })
                                                }
                                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                                            >
                                                {b.allowDownload ? "Restrict DL" : "Allow DL"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void toggleBookField(b, {
                                                        status: b.status === "Active" ? "Inactive" : "Active",
                                                    })
                                                }
                                                className="px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 text-xs font-semibold cursor-pointer"
                                            >
                                                {b.status === "Active" ? "Disable" : "Enable"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void handleDelete(b)}
                                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                aria-label={`Delete ${b.title}`}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
