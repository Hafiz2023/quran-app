"use client";

import { useCallback, useEffect, useState } from "react";
import { BookOpenCheck, CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import { ACADEMY_COURSES, type AcademyCourse } from "@/lib/constants/academy";
import { fetchWithTimeout } from "@/lib/http/fetchWithTimeout";
import type { ExamRecord, ExamStatus } from "@/features/examinations/types";
import { StatusChip } from "@/components/admin/StatusChip";

interface ExamFormState {
    title: string;
    course: AcademyCourse;
    description: string;
    scheduledAt: string;
    durationMinutes: number;
    totalMarks: number;
    status: ExamStatus;
}

const EMPTY_FORM: ExamFormState = {
    title: "",
    course: ACADEMY_COURSES[0],
    description: "",
    scheduledAt: "",
    durationMinutes: 45,
    totalMarks: 100,
    status: "Draft",
};

function toLocalDateTimeInput(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export default function AdminExamsPage() {
    const [exams, setExams] = useState<ExamRecord[]>([]);
    const [form, setForm] = useState<ExamFormState>(EMPTY_FORM);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadExams = useCallback(async () => {
        try {
            const response = await fetchWithTimeout("/api/exams");
            const json = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(json?.error ?? "Failed to load exams.");
            }
            setExams(Array.isArray(json?.exams) ? json.exams : []);
            setError(null);
        } catch (loadError) {
            setError(loadError instanceof Error ? loadError.message : "Failed to load exams.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadExams();
    }, [loadExams]);

    const resetForm = () => {
        setForm(EMPTY_FORM);
        setEditingId(null);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setFeedback(null);
        setSaving(true);
        try {
            const response = await fetchWithTimeout(
                editingId ? `/api/exams/${encodeURIComponent(editingId)}` : "/api/exams",
                {
                    method: editingId ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...form,
                        scheduledAt: new Date(form.scheduledAt).toISOString(),
                    }),
                }
            );
            const json = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(json?.error ?? "Failed to save exam.");
            }

            setFeedback(editingId ? "Exam updated." : "Exam created.");
            resetForm();
            await loadExams();
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Failed to save exam.");
        } finally {
            setSaving(false);
        }
    };

    const startEditing = (exam: ExamRecord) => {
        setEditingId(exam.id);
        setForm({
            title: exam.title,
            course: exam.course,
            description: exam.description,
            scheduledAt: toLocalDateTimeInput(exam.scheduledAt),
            durationMinutes: exam.durationMinutes,
            totalMarks: exam.totalMarks,
            status: exam.status,
        });
        setError(null);
        setFeedback(null);
    };

    const handleDelete = async (exam: ExamRecord) => {
        if (!window.confirm(`Delete "${exam.title}"? This cannot be undone.`)) return;
        setError(null);
        setFeedback(null);
        try {
            const response = await fetchWithTimeout(`/api/exams/${encodeURIComponent(exam.id)}`, {
                method: "DELETE",
            });
            const json = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(json?.error ?? "Failed to delete exam.");
            }
            if (editingId === exam.id) resetForm();
            setFeedback("Exam deleted.");
            await loadExams();
        } catch (deleteError) {
            setError(deleteError instanceof Error ? deleteError.message : "Failed to delete exam.");
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold">
                    <BookOpenCheck className="text-emerald-600" /> Exam Management
                </h1>
                <p className="text-sm text-slate-500">Create, schedule, publish, and maintain academy exams.</p>
            </div>

            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            {feedback && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{feedback}</div>}

            <div className="grid gap-6 xl:grid-cols-[minmax(280px,360px)_1fr]">
                <form
                    onSubmit={handleSubmit}
                    className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                        {editingId ? <Pencil size={17} /> : <Plus size={18} />}
                        {editingId ? "Edit Exam" : "Create Exam"}
                    </h2>
                    <div>
                        <label htmlFor="exam-title" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Title</label>
                        <input
                            id="exam-title"
                            required
                            minLength={3}
                            maxLength={120}
                            value={form.title}
                            onChange={(event) => setForm({ ...form, title: event.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                    <div>
                        <label htmlFor="exam-course" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Course</label>
                        <select
                            id="exam-course"
                            value={form.course}
                            onChange={(event) => setForm({ ...form, course: event.target.value as AcademyCourse })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            {ACADEMY_COURSES.map((course) => <option key={course} value={course}>{course}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="exam-description" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Description</label>
                        <textarea
                            id="exam-description"
                            rows={3}
                            maxLength={1000}
                            value={form.description}
                            onChange={(event) => setForm({ ...form, description: event.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                    <div>
                        <label htmlFor="exam-schedule" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Scheduled date &amp; time</label>
                        <input
                            id="exam-schedule"
                            required
                            type="datetime-local"
                            value={form.scheduledAt}
                            onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="exam-duration" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Minutes</label>
                            <input
                                id="exam-duration"
                                required
                                type="number"
                                min={5}
                                max={240}
                                step={1}
                                value={form.durationMinutes}
                                onChange={(event) => setForm({ ...form, durationMinutes: Number(event.target.value) })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                        <div>
                            <label htmlFor="exam-marks" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Total marks</label>
                            <input
                                id="exam-marks"
                                required
                                type="number"
                                min={1}
                                max={1000}
                                step={1}
                                value={form.totalMarks}
                                onChange={(event) => setForm({ ...form, totalMarks: Number(event.target.value) })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="exam-status" className="mb-1 block text-xs font-semibold uppercase text-slate-500">Status</label>
                        <select
                            id="exam-status"
                            value={form.status}
                            onChange={(event) => setForm({ ...form, status: event.target.value as ExamStatus })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="Draft">Draft</option>
                            <option value="Published">Published</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {saving ? "Saving..." : editingId ? "Save Changes" : "Create Exam"}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <h2 className="font-bold">Scheduled Exams</h2>
                        <span className="text-xs text-slate-500">{exams.length} total</span>
                    </div>
                    {loading ? (
                        <p className="p-6 text-sm text-slate-500">Loading exams…</p>
                    ) : exams.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500">No exams yet. Create one to get started.</p>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {exams.map((exam) => (
                                <article key={exam.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-bold">{exam.title}</h3>
                                            <StatusChip status={exam.status} />
                                        </div>
                                        <p className="text-sm text-slate-600 dark:text-slate-300">{exam.course}</p>
                                        {exam.description && <p className="text-xs text-slate-500">{exam.description}</p>}
                                        <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <CalendarClock size={14} />
                                            {new Date(exam.scheduledAt).toLocaleString()} · {exam.durationMinutes} min · {exam.totalMarks} marks
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => startEditing(exam)}
                                            aria-label={`Edit ${exam.title}`}
                                            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => void handleDelete(exam)}
                                            aria-label={`Delete ${exam.title}`}
                                            className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
